// This file should contain a series of components that are children of circuit-processor.js's Component class.
// These children should extend the base class to do the following:
// 1. Set the component name and number of input & output ports.
// 2. Extend the process() function to set the values of output ports to the results of acting on the input ports' values.
// 2.5. Ensure that the original Component's process function is called as well.

import { Component } from './circuit-processor.js';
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
