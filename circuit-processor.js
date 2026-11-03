// Contains information about the state of a port.
export class Port {
    constructor(targetID, targetPort) {
        this.targetID = targetID; // The ID of the sender (if input port) or recipient (if output port) of the value data.
        this.targetPort = targetPort; // The port that sent (if input port) or will receive (if output port) the value data.
        this.value = 0; // The value the port will be set to.
        this.readyToBeProcessed = false; // Decides whether the inputs will be processed to outputs on this step.
    }
}

// Defines the properties and general behavior of a component.
// Other components will extend this class and override the process function to change their behavior.
export class Component {
    constructor(componentName, componentID, inputPortsCount, outputPortsCount) {
        this.componentName = componentName; // The name of the type of component.
        this.componentID = componentID; // The ID of the component, which others will reference to identify it in the components list.

        this.inputPorts = new Array(inputPortsCount); // An array of Ports containing input values.
        this.outputPorts = new Array(outputPortsCount); // An array of Ports containing output values.
        this.initializePorts();
    }

    // Populate empty slots without replacing ports that have already been connected.
    initializePorts() {
        for (let i = 0; i < this.inputPorts.length; i++)
            if (!this.inputPorts[i]) this.inputPorts[i] = new Port(null, null);

        for (let i = 0; i < this.outputPorts.length; i++)
            if (!this.outputPorts[i]) this.outputPorts[i] = new Port(null, null);
    }

    // Reads input values, acts on said inputs and sets output ports values.
    // Should be overriden by any extending components to define behavior and call sendOutputs.
    process() {
        console.log(this.componentName + " is processing.");

        // Now that all inputs are being processed, need to wait for new set.
        for (const inputPort of this.inputPorts)
            inputPort.readyToBeProcessed = false;
    }

    // Registers an input port on this component as being connected to an output port of another.
    // @param attacheeID: the ID of the component attaching to this component's input port.
    // @param attacheePort: the output port on the component being attached to this component's input port.
    // @param targetPort: the input port on this component the output port on the other component wants to connect to.
    attachInputPort(attacheeID, attacheePort, targetPort)
    {
        // Target port shouldn't be larger than or equal to the total number of ports or less than 0.
        if (!Number.isInteger(targetPort) || targetPort >= this.inputPorts.length || targetPort < 0)
        {
            console.error("A component tried to attach to a port out of range.");
            return;
        }

        // Creates a new port with the relevant information and sets the targetPort to it.
        var newInputPortData = new Port(attacheeID, attacheePort);
        this.inputPorts[targetPort] = newInputPortData;
    }

    // Registers an output port on this component as being connected to an input port of another.
    // componentsList: the list of all the components in the circuit. Needed to call the target's attachInputPort function.
    // @param localOutputPortID: the output port on this component that will be linked to the input port on the target.
    // @param componentIDToAttachTo: the ID of the component that contains the input port this component's output port will be linked to.
    // @param componentPortToAttachTo: the input port on the other component that this component's output port will be linked to.
    attachOutputPort(componentsList, localOutputPortID, componentIDToAttachTo, componentPortToAttachTo) {
        const target = componentsList[componentIDToAttachTo];
        if (!Number.isInteger(localOutputPortID) || localOutputPortID < 0 || localOutputPortID >= this.outputPorts.length ||
            !target || !Number.isInteger(componentPortToAttachTo) || componentPortToAttachTo < 0 || componentPortToAttachTo >= target.inputPorts.length) {
            console.error("A component tried to attach to a port out of range.");
            return;
        }

        // Creates a new output port targetting the other component's input port and replaces the old local output port.
        var newLocalOutputPort = new Port(componentIDToAttachTo, componentPortToAttachTo);
        this.outputPorts[localOutputPortID] = newLocalOutputPort;

        // Tells the other component's input port to list this output port as the linked one.
        target.attachInputPort(this.componentID, localOutputPortID, componentPortToAttachTo);
    }

    // Sets the value on the specified input port to a newly given value.
    // Intended to be called by the sendOutputs function on an attached component, not directly by this one.
    // @param inputPort: the port whose value will be updated with newValue.
    // @param newValue: the number that inputPort's value will be updated to.
    receiveInput(inputPort, newValue) {
        // Prints an error if an impossible port is targetted.
        if (!Number.isInteger(inputPort) || inputPort >= this.inputPorts.length || inputPort < 0) {
            console.error(this.componentName + ": received transmission to an input port outside its range.");
            return;
        }

        // Sets the target port's value to the new one.
        this.inputPorts[inputPort].value = newValue;

        // The port has received an input, so it is ready to be processed on the next step.
        this.inputPorts[inputPort].readyToBeProcessed = true;
    }

    // Sends out the value on every output port to its linked target.
    // @param componentsArray: the list of all components in the circuit. Needed to call receive input on the targets with the given information.
    sendOutputs(componentsArray) {
        for (const outputPort of this.outputPorts) {
            if (outputPort.targetID != null)
                componentsArray[outputPort.targetID].receiveInput(outputPort.targetPort, outputPort.value);
        }
    }
}

// Contains information about, and defines the behavior of, a circuit.
export class Circuit {
    constructor(circuitName) {
        this.circuitName = circuitName; // The title of the circuit.
        this.components = new Array(); // A list of the components on this circuit.
    }

    linkComponentsOutputToInput(componentOutputtingID, componentOutputtingPort, componentInputtingID, componentInputtingPort) {
        var outputtingComponentIndex, inputtingComponentIndex;

        for (let i = 0; i < this.components.length; i++) {
            if (this.components[i].componentID == componentOutputtingID)
                outputtingComponentIndex = i;

            if (this.components[i].componentID == componentInputtingID)
                inputtingComponentIndex = i;
        }

        if (outputtingComponentIndex == null || inputtingComponentIndex == null) {
            console.log("outputIndex: " + outputtingComponentIndex + ", inputIndex: " + inputtingComponentIndex);
            return;
        }

        this.components[outputtingComponentIndex].outputPorts[componentOutputtingPort].targetID = componentInputtingID;
        this.components[outputtingComponentIndex].outputPorts[componentOutputtingPort].targetPort = componentInputtingPort;

        this.components[inputtingComponentIndex].inputPorts[componentInputtingPort].targetID = componentOutputtingID;
        this.components[inputtingComponentIndex].inputPorts[componentInputtingPort].targetPort = componentOutputtingPort;
    }

    // Performs a process call on each component on the array if its inputs have been received.
    nextStep() {
        // Components process in list order, so a signal can reach a later component in this step.
        for (const component of this.components) {
            if (component.inputPorts.every(inputPort => inputPort.readyToBeProcessed))
                component.process(this.components);
        }
    }
}
