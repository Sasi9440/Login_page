// Wake-word detection using Web Speech API
class WakeWordDetector {
  constructor(wakeWord = 'hey assistant', onWakeWordDetected, onTranscript) {
    this.wakeWord = wakeWord.toLowerCase();
    this.onWakeWordDetected = onWakeWordDetected;
    this.onTranscript = onTranscript;
    this.recognition = null;
    this.isListening = false;
    this.initRecognition();
  }

  initRecognition() {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      console.error('Speech recognition not supported');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = new SpeechRecognition();
    this.recognition.continuous = true;
    this.recognition.interimResults = false;
    this.recognition.lang = 'en-US';

    this.recognition.onresult = (event) => {
      const transcript = event.results[event.results.length - 1][0].transcript;
      const transcriptLower = transcript.toLowerCase().trim();
      console.log('Heard:', transcript);
      
      // Send transcript to parent
      if (this.onTranscript) {
        this.onTranscript(transcript);
      }
      
      if (transcriptLower.includes(this.wakeWord)) {
        console.log('Wake word detected!');
        if (this.onWakeWordDetected) {
          this.onWakeWordDetected();
        }
      }
    };

    this.recognition.onerror = (event) => {
      if (event.error === 'aborted') {
        console.log('Recognition aborted, ignoring');
        return;
      }
      if (event.error === 'audio-capture') {
        console.error('Microphone access error. Please check permissions.');
        this.isListening = false;
        return;
      }
      console.error('Speech recognition error:', event.error);
      if (event.error === 'no-speech') {
        this.restart();
      }
    };

    this.recognition.onend = () => {
      if (this.isListening) {
        this.restart();
      }
    };
  }

  start() {
    if (this.recognition && !this.isListening) {
      try {
        this.isListening = true;
        this.recognition.start();
        console.log('Wake word detection started');
      } catch (e) {
        console.error('Failed to start recognition:', e);
        this.isListening = false;
      }
    }
  }

  stop() {
    if (this.recognition && this.isListening) {
      try {
        this.isListening = false;
        this.recognition.stop();
        console.log('Wake word detection stopped');
      } catch (e) {
        console.error('Failed to stop recognition:', e);
      }
    }
  }

  restart() {
    if (this.isListening) {
      setTimeout(() => {
        try {
          this.recognition.start();
        } catch (e) {
          console.log('Recognition restart delayed');
        }
      }, 100);
    }
  }
}

export default WakeWordDetector;
