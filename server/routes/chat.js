const express = require('express');
const axios = require('axios');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

router.post('/', authenticateToken, async (req, res) => {
  const { message, history } = req.body;
  
  try {
    const response = await axios.post('http://127.0.0.1:8000/chat', {
      question: message
    });
    
    const aiResponse = response.data.answer || response.data.response || response.data;
    
    // Prevent echoing the input
    if (typeof aiResponse === 'string' && aiResponse.trim() !== message.trim()) {
      res.json({ response: aiResponse });
    } else {
      res.json({ response: 'I apologize, but I could not generate a proper response. Please try rephrasing your question.' });
    }
  } catch (error) {
    console.error('Chat Error:', error.message);
    res.json({ response: 'AI server is currently offline. Please try again later.' });
  }
});

module.exports = router;
