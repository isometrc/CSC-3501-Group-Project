// This file should contain a series of components that are children of circuit-processor.js's Component class.
// These children should extend the base class to do the following:
// 1. Set the component name and number of input & output ports.
// 2. Extend the process() function to set the values of output ports to the results of acting on the input ports' values.
// 2.5. Ensure that the original Component's process function is called as well.

import { Component, Port } from './circuit-processor.js';

export class ANDGate extends Component {
    constructor(componentID, inputPortsCount = 2, outputPortsCount = 1) {
        super("AND Gate", componentID, inputPortsCount, outputPortsCount);
    }

    process(componentsArray) {
        super.process();

        const result = this.inputPorts.reduce((value, port) => value & port.value, 1);
        for (const port of this.outputPorts) port.value = result;

        this.sendOutputs(componentsArray);
    }
}

export class ORGate extends Component {
    constructor(componentID, inputPortsCount = 2, outputPortsCount = 1) {
        super("OR Gate", componentID, inputPortsCount, outputPortsCount);
    }

    process(componentsArray) {
        super.process();

        const result = this.inputPorts.reduce((value, port) => value | port.value, 0);
        for (const port of this.outputPorts) port.value = result;

        this.sendOutputs(componentsArray);
    }
}

export class XORGate extends Component {
    constructor(componentID, inputPortsCount = 2, outputPortsCount = 1) {
        super("XOR Gate", componentID, inputPortsCount, outputPortsCount);
    }

    process(componentsArray) {
        super.process();

        const result = this.inputPorts.reduce((value, port) => value ^ port.value, 0);
        for (const port of this.outputPorts) port.value = result;

        this.sendOutputs(componentsArray);
    }
}

export class Emitter extends Component {
    constructor(componentID, inputPortsCount = 0, outputPortsCount = 5) {
        super("Emitter", componentID, inputPortsCount, outputPortsCount);
    }

    process(componentsArray) {
        super.process();

        for (const outputPort of this.outputPorts) port.value = 1;

        this.sendOutputs(componentsArray);
    }
}

export class LED extends Component {
    constructor(componentID, inputPortsCount = 1, outputPortsCount = 1) {
        super("LED", componentID, inputPortsCount, outputPortsCount);
    }

    process(componentsArray) {
        super.process();

        if (this.outputPorts[0].value == 1)
            console.log("The LED is ON");
        else
            console.log("The LED is OFF");

        this.outputPorts[0].value = this.inputPorts[0].value;

        this.sendOutputs(componentsArray);
    }
}

export class NOTGate extends Component {
    constructor(componentID, inputPortsCount = 1, outputPortsCount = 1) {
        super("NOT Gate", componentID, inputPortsCount, outputPortsCount);
    }

    process(componentsArray) {
        super.process();

        const result = this.inputPorts[0].value === 0 ? 1 : 0;
        for (const port of this.outputPorts) port.value = result;

        this.sendOutputs(componentsArray);
    }
}

export class NANDGate extends Component {
    constructor(componentID, inputPortsCount = 2, outputPortsCount = 1) {
        super("NAND Gate", componentID, inputPortsCount, outputPortsCount);
    }

    process(componentsArray) {
        super.process();

        const result = this.inputPorts.reduce((value, port) => value & port.value, 1) === 0 ? 1 : 0;
        for (const port of this.outputPorts) port.value = result;

        this.sendOutputs(componentsArray);
    }
}

export class NORGate extends Component {
    constructor(componentID, inputPortsCount = 2, outputPortsCount = 1) {
        super("NOR Gate", componentID, inputPortsCount, outputPortsCount);
    }

    process(componentsArray) {
        super.process();

        const result = this.inputPorts.reduce((value, port) => value | port.value, 0) === 0 ? 1 : 0;
        for (const port of this.outputPorts) port.value = result;

        this.sendOutputs(componentsArray);
    }
}

export class Switch extends Component {
  // Creates a switch with 0 input ports and 1 output port.
  // isOn = 0 means the switch starts turned off unless another value is given.
  constructor(componentID, isOn = 0) {
    super("Switch", componentID, 0, 1);
    this.isOn = isOn; // Stores the current state of the switch: 1 (on) or 0 (off).
  }

  // Flips the switch state. Intended to be called when the player clicks the switch.
  toggle() {
    this.isOn = this.isOn === 0 ? 1 : 0;
  }

  // Sets the output port to the switch's current state and sends it to the connected component.
  process(componentsArray) {
    super.process();

    for (const port of this.outputPorts) port.value = this.isOn;

    this.sendOutputs(componentsArray);
  }
}
