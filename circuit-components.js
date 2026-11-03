// This file should contain a series of components that are children of circuit-processor.js's Component class.
// These children should extend the base class to do the following:
// 1. Set the component name and number of input & output ports.
// 2. Extend the process() function to set the values of output ports to the results of acting on the input ports' values.
// 2.5. Ensure that the original Component's process function is called as well.

import { Component, Port } from './circuit-processor.js';
export class ANDGate extends Component {
    constructor(componentID) {
        super("AND Gate", componentID, 2, 1);
    }

    process(componentsArray) {
        super.process();

        const inputA = this.inputPorts[0].value;
        const inputB = this.inputPorts[1].value;

        this.outputPorts[0].value = inputA & inputB;

        this.sendOutputs(componentsArray);
    }
}

export class ORGate extends Component {
    constructor(componentID) {
        super("OR Gate", componentID, 2, 1);
    }

    process(componentsArray) {
        super.process();

        const inputA = this.inputPorts[0].value;
        const inputB = this.inputPorts[1].value;

        this.outputPorts[0].value = inputA | inputB;

        this.sendOutputs(componentsArray);
    }
}

export class XORGate extends Component {
    constructor(componentID) {
        super("XOR Gate", componentID, 2, 1);
    }

    process(componentsArray) {
        super.process();

        const inputA = this.inputPorts[0].value;
        const inputB = this.inputPorts[1].value;

        this.outputPorts[0].value = inputA ^ inputB;

        this.sendOutputs(componentsArray);
    }
}
