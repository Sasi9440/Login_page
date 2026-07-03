import React, { useState } from 'react';

const skinTones = [
  { label: 'Light', value: 0xf5cba7 },
  { label: 'Medium Light', value: 0xe8b89a },
  { label: 'Medium', value: 0xd4956a },
  { label: 'Medium Dark', value: 0xc68642 },
  { label: 'Dark', value: 0x8d5524 },
];

const hairColors = [
  { label: 'Black', value: 0x1a1a1a },
  { label: 'Brown', value: 0x3d2b1f },
  { label: 'Blonde', value: 0xf4d03f },
  { label: 'Red', value: 0xc0392b },
  { label: 'Grey', value: 0x7f8c8d },
  { label: 'White', value: 0xffffff },
];

const hairStyles = [
  { label: 'Short', value: 'short' },
  { label: 'Long', value: 'long' },
  { label: 'Bald', value: 'bald' },
  { label: 'Curly', value: 'curly' },
];

const eyeColors = [
  { label: 'Brown', value: 0x6b3a2a },
  { label: 'Blue', value: 0x2980b9 },
  { label: 'Green', value: 0x27ae60 },
  { label: 'Black', value: 0x1a1a1a },
  { label: 'Hazel', value: 0x8b6914 },
];

const shirtColors = [
  { label: 'Blue', value: 0x2980b9 },
  { label: 'Red', value: 0xe74c3c },
  { label: 'Green', value: 0x27ae60 },
  { label: 'Purple', value: 0x8e44ad },
  { label: 'Orange', value: 0xe67e22 },
  { label: 'Black', value: 0x2c3e50 },
  { label: 'White', value: 0xecf0f1 },
];

const AvatarCustomizer = ({ config, onChange, onClose }) => {
  const toHex = (val) => `#${val.toString(16).padStart(6, '0')}`;

  const Section = ({ title, children }) => (
    <div style={{ marginBottom: '16px' }}>
      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>{title}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>{children}</div>
    </div>
  );

  const ColorDot = ({ item, selected, onClick }) => (
    <div onClick={() => onClick(item.value)}
      title={item.label}
      style={{
        width: '28px', height: '28px', borderRadius: '50%',
        backgroundColor: toHex(item.value),
        border: selected ? '3px solid white' : '2px solid rgba(255,255,255,0.2)',
        cursor: 'pointer', transition: 'transform 0.2s',
        transform: selected ? 'scale(1.2)' : 'scale(1)',
        boxShadow: selected ? '0 0 8px rgba(255,255,255,0.6)' : 'none'
      }}
    />
  );

  const StyleBtn = ({ item, selected, onClick }) => (
    <button onClick={() => onClick(item.value)}
      style={{
        padding: '6px 12px', borderRadius: '20px', fontSize: '12px', cursor: 'pointer',
        border: selected ? '2px solid white' : '1px solid rgba(255,255,255,0.2)',
        background: selected ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.05)',
        color: 'white', transition: 'all 0.2s'
      }}
    >{item.label}</button>
  );

  return (
    <div style={{
      position: 'absolute', top: 0, left: '-280px', width: '260px',
      background: 'rgba(20,20,30,0.97)', backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.15)', borderRadius: '16px',
      padding: '16px', zIndex: 100, boxShadow: '0 8px 32px rgba(0,0,0,0.5)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ color: 'white', margin: 0, fontSize: '15px' }}>🎨 Customize Avatar</h3>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: '18px' }}>✕</button>
      </div>

      <Section title="Skin Tone">
        {skinTones.map(item => (
          <ColorDot key={item.value} item={item} selected={config.skinColor === item.value} onClick={(v) => onChange({ ...config, skinColor: v })} />
        ))}
      </Section>

      <Section title="Hair Style">
        {hairStyles.map(item => (
          <StyleBtn key={item.value} item={item} selected={config.hairStyle === item.value} onClick={(v) => onChange({ ...config, hairStyle: v })} />
        ))}
      </Section>

      <Section title="Hair Color">
        {hairColors.map(item => (
          <ColorDot key={item.value} item={item} selected={config.hairColor === item.value} onClick={(v) => onChange({ ...config, hairColor: v })} />
        ))}
      </Section>

      <Section title="Eye Color">
        {eyeColors.map(item => (
          <ColorDot key={item.value} item={item} selected={config.eyeColor === item.value} onClick={(v) => onChange({ ...config, eyeColor: v })} />
        ))}
      </Section>

      <Section title="Shirt Color">
        {shirtColors.map(item => (
          <ColorDot key={item.value} item={item} selected={config.shirtColor === item.value} onClick={(v) => onChange({ ...config, shirtColor: v })} />
        ))}
      </Section>
    </div>
  );
};

export default AvatarCustomizer;
