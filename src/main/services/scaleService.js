const { EventEmitter } = require('events');

class ScaleService extends EventEmitter {
  constructor() {
    super();
    this.port = null;
    this.isConnected = false;
    // In a real application, you would require('serialport') here.
    // For this stub, we simulate a serial port.
  }

  async connect(comPort = 'COM1', baudRate = 9600) {
    if (this.isConnected) return true;
    
    // Simulate connection delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    this.isConnected = true;
    this.emit('connected', { port: comPort, baudRate });
    console.log(`Connected to electronic scale on ${comPort} at ${baudRate} baud.`);
    return true;
  }

  async disconnect() {
    if (!this.isConnected) return true;
    this.isConnected = false;
    this.emit('disconnected');
    return true;
  }

  async fetchWeight() {
    if (!this.isConnected) {
      throw new Error('Scale is not connected.');
    }
    
    // Simulate fetching weight from serial port
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Return a random weight between 0.1 and 5.0 kg for simulation purposes
    const simulatedWeight = (Math.random() * 4.9 + 0.1).toFixed(3);
    
    return parseFloat(simulatedWeight);
  }
}

module.exports = new ScaleService();
