import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import AvatarCustomizer from './AvatarCustomizer';

const DEFAULT_CONFIG = {
  skinColor: 0xf5cba7,
  hairColor: 0x3d2b1f,
  hairStyle: 'short',
  eyeColor: 0x1a1a1a,
  shirtColor: 0x2980b9,
};

const Avatar3D = ({ isListening, isSpeaking, voiceGender, voiceInput, onSendVoiceInput, onToggleMic, userInfo }) => {
  const mountRef = useRef(null);
  const mouthRef = useRef(null);
  const animationRef = useRef(null);
  const rendererRef = useRef(null);
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [showCustomizer, setShowCustomizer] = useState(false);

  const getInitials = () => {
    if (!userInfo?.name) return '?';
    return userInfo.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  useEffect(() => {
    // Cleanup previous
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    if (rendererRef.current && mountRef.current) {
      try { mountRef.current.removeChild(rendererRef.current.domElement); } catch (e) {}
      rendererRef.current.dispose();
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(300, 300);
    renderer.setClearColor(0x000000, 0);
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const pLight = new THREE.PointLight(0xffffff, 0.8);
    pLight.position.set(5, 5, 5);
    scene.add(pLight);
    const fLight = new THREE.PointLight(0xffffff, 0.3);
    fLight.position.set(-5, -3, 3);
    scene.add(fLight);

    // Head
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 32),
      new THREE.MeshPhongMaterial({ color: config.skinColor, shininess: 60 })
    );
    scene.add(head);

    // Neck
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.3, 0.4, 16),
      new THREE.MeshPhongMaterial({ color: config.skinColor })
    );
    neck.position.set(0, -1.1, 0);
    scene.add(neck);

    // Hair
    if (config.hairStyle !== 'bald') {
      const hairMat = new THREE.MeshPhongMaterial({ color: config.hairColor, shininess: 70 });
      if (config.hairStyle === 'short') {
        const hair = new THREE.Mesh(new THREE.SphereGeometry(1.04, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.38), hairMat);
        hair.position.set(0, 0.15, 0);
        head.add(hair);
      } else if (config.hairStyle === 'long') {
        const top = new THREE.Mesh(new THREE.SphereGeometry(1.06, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
        top.position.set(0, 0.05, 0);
        head.add(top);
        [-1, 1].forEach(side => {
          const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.06, 1.2, 8), hairMat);
          strand.position.set(side * 0.95, -0.5, 0);
          strand.rotation.z = side * 0.2;
          head.add(strand);
        });
      } else if (config.hairStyle === 'curly') {
        for (let i = 0; i < 12; i++) {
          const angle = (i / 12) * Math.PI * 2;
          const curl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), hairMat);
          curl.position.set(Math.cos(angle) * 0.85, 0.6 + Math.sin(i) * 0.2, Math.sin(angle) * 0.85);
          head.add(curl);
        }
        const topCurl = new THREE.Mesh(new THREE.SphereGeometry(1.02, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.4), hairMat);
        topCurl.position.set(0, 0.1, 0);
        head.add(topCurl);
      }
    }

    // Eyes
    [[-0.32, 0.28], [0.32, 0.28]].forEach(([x, y]) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), new THREE.MeshPhongMaterial({ color: 0xffffff }));
      eye.position.set(x, y, 0.88);
      head.add(eye);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), new THREE.MeshPhongMaterial({ color: config.eyeColor }));
      pupil.position.set(x, y, 1.0);
      head.add(pupil);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0xffffff }));
      shine.position.set(x + 0.04, y + 0.04, 1.06);
      head.add(shine);
    });

    // Eyebrows
    [[-0.32, 0.52], [0.32, 0.52]].forEach(([x, y]) => {
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.05), new THREE.MeshPhongMaterial({ color: config.hairColor }));
      brow.position.set(x, y, 0.92);
      head.add(brow);
    });

    // Nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshPhongMaterial({ color: config.skinColor }));
    nose.position.set(0, 0.0, 0.98);
    head.add(nose);

    // Mouth
    const mouth = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.06, 16, 100, Math.PI),
      new THREE.MeshPhongMaterial({ color: 0xc0392b })
    );
    mouth.position.set(0, -0.32, 0.88);
    mouth.rotation.x = Math.PI;
    head.add(mouth);
    mouthRef.current = mouth;

    // Ears
    [[-1.02, 0.05], [1.02, 0.05]].forEach(([x, y]) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), new THREE.MeshPhongMaterial({ color: config.skinColor }));
      ear.position.set(x, y, 0);
      head.add(ear);
    });

    // Shirt
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.7, 0.6, 16, 1, true),
      new THREE.MeshPhongMaterial({ color: config.shirtColor, side: THREE.DoubleSide })
    );
    body.position.set(0, -1.55, 0);
    scene.add(body);

    // Animation
    let mouthOpenAmount = 0;
    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);
      if (!isListening && !isSpeaking) head.rotation.y += 0.0314;
      if (isListening) {
        head.rotation.y = Math.sin(Date.now() * 0.003) * 0.3;
        const s = 1 + Math.sin(Date.now() * 0.005) * 0.04;
        head.scale.set(s, s, 1);
      } else {
        head.scale.set(1, 1, 1);
      }
      if (isSpeaking) {
        head.rotation.y += (0 - head.rotation.y) * 0.1;
        mouthOpenAmount = Math.abs(Math.sin(Date.now() * 0.02)) * 0.5;
      } else {
        mouthOpenAmount *= 0.9;
      }
      if (mouthRef.current) mouthRef.current.scale.y = 1 + mouthOpenAmount;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (mountRef.current && renderer.domElement) {
        try { mountRef.current.removeChild(renderer.domElement); } catch (e) {}
      }
      renderer.dispose();
    };
  }, [config]);

  const colorHex = `#${config.shirtColor.toString(16).padStart(6, '0')}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', gap: '12px', position: 'relative' }}>

      {/* Customize button */}
      <button
        onClick={() => setShowCustomizer(!showCustomizer)}
        style={{
          alignSelf: 'flex-end', padding: '6px 14px', borderRadius: '20px', fontSize: '12px',
          background: showCustomizer ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.2)', color: 'white', cursor: 'pointer'
        }}
      >
        🎨 Customize
      </button>

      {/* Customizer panel */}
      {showCustomizer && (
        <AvatarCustomizer
          config={config}
          onChange={setConfig}
          onClose={() => setShowCustomizer(false)}
        />
      )}

      {/* 3D Canvas */}
      <div ref={mountRef} onClick={onToggleMic} style={{
        width: '300px', height: '300px', borderRadius: '50%', overflow: 'hidden',
        boxShadow: isSpeaking ? '0 0 40px rgba(102,126,234,0.8)' : isListening ? '0 0 40px rgba(244,67,54,0.8)' : '0 10px 40px rgba(0,0,0,0.3)',
        transition: 'box-shadow 0.3s ease', cursor: 'pointer'
      }} />

      {/* User badge */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          padding: '5px 14px', borderRadius: '20px',
          background: `${colorHex}33`, border: `1px solid ${colorHex}88`
        }}>
          <span style={{ color: 'white', fontWeight: 700, fontSize: '14px' }}>{getInitials()}</span>
          <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '13px' }}>
            {userInfo?.name ? userInfo.name.split(' ')[0] : 'User'}
          </span>
        </div>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', margin: 0 }}>
          {isSpeaking ? '🗣️ Speaking...' : isListening ? '🎤 Listening...' : '🤖 AI Assistant'}
        </p>
      </div>

      {/* Voice input box */}
      <div style={{
        width: '100%', padding: '12px',
        backgroundColor: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(10px)',
        borderRadius: '10px', border: '1px solid rgba(255,255,255,0.2)',
        minHeight: '70px', color: 'white', fontSize: '14px', wordWrap: 'break-word'
      }}>
        {voiceInput || <span style={{ color: 'rgba(255,255,255,0.35)', fontStyle: 'italic' }}>Voice input will appear here...</span>}
      </div>

      {voiceInput && (
        <button onClick={onSendVoiceInput} style={{
          width: '100%', padding: '10px', backgroundColor: 'rgba(76,175,80,0.8)',
          color: 'white', border: '1px solid rgba(255,255,255,0.3)',
          borderRadius: '12px', cursor: 'pointer', fontSize: '14px',
          backdropFilter: 'blur(10px)', boxShadow: '0 4px 15px rgba(76,175,80,0.3)'
        }}>
          Send
        </button>
      )}
    </div>
  );
};

export default Avatar3D;
