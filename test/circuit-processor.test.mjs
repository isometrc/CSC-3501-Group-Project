import test from 'node:test';
import assert from 'node:assert/strict';
import { Component, Circuit, Port } from '../circuit-processor.js';
import { ANDGate, ORGate, XORGate, NOTGate, NANDGate, NORGate, Switch } from '../circuit-components.js';

for (const [a, b, expected] of [[0, 0, 1], [0, 1, 0], [1, 0, 0], [1, 1, 0]]) {
    test(`NOR ${a}, ${b} produces ${expected} and propagates`, () => {
        const gate = new NORGate(0);
        const sink = new Component('sink', 1, 1, 0);
        const components = [gate, sink];
        gate.attachOutputPort(components, 0, 1, 0);
        assert.equal(gate.componentName, 'NOR Gate');
        gate.receiveInput(0, a);
        gate.receiveInput(1, b);
        gate.process(components);
        assert.equal(gate.outputPorts[0].value, expected);
        assert.equal(sink.inputPorts[0].value, expected);
        assert.equal(sink.inputPorts[0].readyToBeProcessed, true);
        assert.ok(gate.inputPorts.every(port => !port.readyToBeProcessed));
    });
}

test('NOR waits for all configured inputs', () => {
    const circuit = new Circuit('NOR input readiness');
    const gate = new NORGate(0);
    circuit.components.push(gate);
    gate.receiveInput(0, 0);
    circuit.nextStep();
    assert.equal(gate.outputPorts[0].value, 0);
    assert.equal(gate.inputPorts[0].readyToBeProcessed, true);
    gate.receiveInput(1, 0);
    circuit.nextStep();
    assert.equal(gate.outputPorts[0].value, 1);
    assert.ok(gate.inputPorts.every(port => !port.readyToBeProcessed));
});

for (const [a, b, expected] of [[0, 0, 1], [0, 1, 1], [1, 0, 1], [1, 1, 0]]) {
    test(`NAND ${a}, ${b} produces ${expected} and propagates`, () => {
        const gate = new NANDGate(0);
        const sink = new Component('sink', 1, 1, 0);
        const components = [gate, sink];
        gate.attachOutputPort(components, 0, 1, 0);
        assert.equal(gate.componentName, 'NAND Gate');
        gate.receiveInput(0, a);
        gate.receiveInput(1, b);
        gate.process(components);
        assert.equal(gate.outputPorts[0].value, expected);
        assert.equal(sink.inputPorts[0].value, expected);
        assert.equal(sink.inputPorts[0].readyToBeProcessed, true);
        assert.ok(gate.inputPorts.every(port => !port.readyToBeProcessed));
    });
}

test('NAND waits for all configured inputs', () => {
    const circuit = new Circuit('NAND input readiness');
    const gate = new NANDGate(0);
    circuit.components.push(gate);
    gate.receiveInput(0, 0);
    circuit.nextStep();
    assert.equal(gate.outputPorts[0].value, 0);
    assert.equal(gate.inputPorts[0].readyToBeProcessed, true);
    gate.receiveInput(1, 1);
    circuit.nextStep();
    assert.equal(gate.outputPorts[0].value, 1);
    assert.ok(gate.inputPorts.every(port => !port.readyToBeProcessed));
});

for (const [input, expected] of [[0, 1], [1, 0]]) {
    test(`NOT ${input} produces ${expected} on every output and propagates`, () => {
        const gate = new NOTGate(0, 1, 2);
        const sink = new Component('sink', 1, 2, 0);
        const components = [gate, sink];
        gate.attachOutputPort(components, 0, 1, 0);
        gate.attachOutputPort(components, 1, 1, 1);
        assert.equal(gate.componentName, 'NOT Gate');
        gate.receiveInput(0, input);
        gate.process(components);
        assert.deepEqual(gate.outputPorts.map(port => port.value), [expected, expected]);
        assert.deepEqual(sink.inputPorts.map(port => port.value), [expected, expected]);
        assert.ok(sink.inputPorts.every(port => port.readyToBeProcessed));
        assert.ok(gate.inputPorts.every(port => !port.readyToBeProcessed));
    });
}

test('NOT waits for its input before processing', () => {
    const circuit = new Circuit('NOT input readiness');
    const gate = new NOTGate(0);
    circuit.components.push(gate);
    assert.deepEqual([gate.inputPorts.length, gate.outputPorts.length], [1, 1]);
    circuit.nextStep();
    assert.equal(gate.outputPorts[0].value, 0);
    gate.receiveInput(0, 0);
    circuit.nextStep();
    assert.equal(gate.outputPorts[0].value, 1);
    assert.equal(gate.inputPorts[0].readyToBeProcessed, false);
});

test('NOT reads only the first input when configured with excess inputs', () => {
    const gate = new NOTGate(0, 2);
    gate.receiveInput(0, 0);
    gate.receiveInput(1, 1);
    gate.process([gate]);
    assert.equal(gate.outputPorts[0].value, 1);
    assert.ok(gate.inputPorts.every(port => !port.readyToBeProcessed));
});

for (const Gate of [ANDGate, ORGate, XORGate, NANDGate, NORGate]) {
    test(`${Gate.name} defaults to two inputs and one output`, () => {
        const gate = new Gate(0);
        assert.equal(gate.inputPorts.length, 2);
        assert.equal(gate.outputPorts.length, 1);
        assert.equal(new Gate(0, 3).outputPorts.length, 1);
    });
}

for (const [Gate, inputs, expected] of [
    [ANDGate, [1, 1, 1], 1],
    [ANDGate, [1, 1, 0, 1], 0],
    [ORGate, [0, 0, 0], 0],
    [ORGate, [0, 0, 1, 0], 1],
    [XORGate, [1, 1, 1], 1],
    [XORGate, [1, 1, 1, 1], 0],
    [NANDGate, [1, 1, 1], 0],
    [NANDGate, [1, 1, 0, 1], 1],
    [NORGate, [0, 0, 0], 1],
    [NORGate, [0, 0, 1, 0], 0],
]) {
    test(`${Gate.name} processes ${inputs.join(', ')} on every output`, () => {
        const gate = new Gate(0, inputs.length, 2);
        const sink = new Component('sink', 1, 2, 0);
        const components = [gate, sink];
        gate.attachOutputPort(components, 0, 1, 0);
        gate.attachOutputPort(components, 1, 1, 1);
        inputs.forEach((value, index) => gate.receiveInput(index, value));
        gate.process(components);
        assert.deepEqual(gate.outputPorts.map(port => port.value), [expected, expected]);
        assert.deepEqual(sink.inputPorts.map(port => port.value), [expected, expected]);
        assert.ok(sink.inputPorts.every(port => port.readyToBeProcessed));
        assert.ok(gate.inputPorts.every(port => !port.readyToBeProcessed));
        assert.deepEqual(sink.inputPorts.map(port => [port.targetID, port.targetPort]), [[0, 0], [0, 1]]);
    });
}

test('nextStep waits for all configured inputs and propagates each output downstream', () => {
    const circuit = new Circuit('multi-port chain');
    const source = new XORGate(0, 3, 2);
    const downstream = new ANDGate(1, 3, 2);
    circuit.components.push(source, downstream);
    source.attachOutputPort(circuit.components, 0, 1, 0);
    source.attachOutputPort(circuit.components, 1, 1, 1);
    source.receiveInput(0, 1);
    source.receiveInput(1, 1);
    downstream.receiveInput(2, 1);
    circuit.nextStep();
    assert.ok(downstream.inputPorts.slice(0, 2).every(port => !port.readyToBeProcessed));
    assert.equal(downstream.inputPorts[2].readyToBeProcessed, true);
    source.receiveInput(2, 1);
    circuit.nextStep();
    assert.deepEqual(downstream.outputPorts.map(port => port.value), [1, 1]);
    assert.ok(source.inputPorts.every(port => !port.readyToBeProcessed));
    assert.ok(downstream.inputPorts.every(port => !port.readyToBeProcessed));
});

test('ports are initialized and initialization preserves connections', () => {
    const component = new Component('test', 0, 2, 1);
    assert.equal(component.inputPorts.length, 2);
    assert.equal(component.outputPorts.length, 1);
    assert.ok([...component.inputPorts, ...component.outputPorts].every(port => port instanceof Port));
    component.attachInputPort(1, 0, 0);
    const connected = component.inputPorts[0];
    component.initializePorts();
    assert.equal(component.inputPorts[0], connected);
});

for (const [a, b, result] of [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]]) {
    test(`XOR ${a}, ${b} produces ${result} and propagates`, () => {
        const gate = new XORGate(0);
        const sink = new Component('sink', 1, 1, 0);
        const components = [gate, sink];
        gate.attachOutputPort(components, 0, 1, 0);
        assert.equal(gate.componentName, 'XOR Gate');
        assert.deepEqual([gate.outputPorts[0].targetID, gate.outputPorts[0].targetPort], [1, 0]);
        assert.deepEqual([sink.inputPorts[0].targetID, sink.inputPorts[0].targetPort], [0, 0]);
        gate.receiveInput(0, a);
        gate.receiveInput(1, b);
        gate.process(components);
        assert.equal(gate.outputPorts[0].value, result);
        assert.equal(sink.inputPorts[0].value, result);
        assert.equal(sink.inputPorts[0].readyToBeProcessed, true);
        assert.ok(gate.inputPorts.every(port => !port.readyToBeProcessed));
    });
}

for (const [a, b, result] of [[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 1]]) {
    test(`AND ${a}, ${b} produces ${result} and propagates`, () => {
        const gate = new ANDGate(0);
        const sink = new Component('sink', 1, 1, 0);
        const components = [gate, sink];
        gate.attachOutputPort(components, 0, 1, 0);
        assert.equal(gate.componentName, 'AND Gate');
        assert.equal(gate.componentID, 0);
        assert.equal(gate.inputPorts.length, 2);
        assert.equal(gate.outputPorts.length, 1);
        gate.receiveInput(0, a);
        gate.receiveInput(1, b);
        gate.process(components);
        assert.equal(gate.outputPorts[0].value, result);
        assert.equal(sink.inputPorts[0].value, result);
        assert.equal(sink.inputPorts[0].readyToBeProcessed, true);
        assert.ok(gate.inputPorts.every(port => !port.readyToBeProcessed));
    });
}

for (const [a, b, result] of [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]]) {
    test(`OR ${a}, ${b} produces ${result} and propagates`, () => {
        const gate = new ORGate(0);
        const sink = new Component('sink', 1, 1, 0);
        const components = [gate, sink];
        gate.attachOutputPort(components, 0, 1, 0);
        assert.equal(gate.componentName, 'OR Gate');
        assert.equal(gate.componentID, 0);
        assert.equal(gate.inputPorts.length, 2);
        assert.equal(gate.outputPorts.length, 1);
        gate.receiveInput(0, a);
        gate.receiveInput(1, b);
        gate.process(components);
        assert.equal(gate.outputPorts[0].value, result);
        assert.equal(sink.inputPorts[0].value, result);
        assert.equal(sink.inputPorts[0].readyToBeProcessed, true);
        assert.ok(gate.inputPorts.every(port => !port.readyToBeProcessed));
    });
}

test('nextStep propagates OR output to an AND gate', () => {
    const circuit = new Circuit('OR to AND');
    const or = new ORGate(0);
    const and = new ANDGate(1);
    circuit.components.push(or, and);
    or.attachOutputPort(circuit.components, 0, 1, 0);
    or.receiveInput(0, 1);
    or.receiveInput(1, 0);
    and.receiveInput(1, 1);
    circuit.nextStep();
    assert.equal(and.outputPorts[0].value, 1);
    assert.ok(or.inputPorts.every(port => !port.readyToBeProcessed));
    assert.ok(and.inputPorts.every(port => !port.readyToBeProcessed));
});

test('nextStep propagates AND output to an XOR gate', () => {
    const circuit = new Circuit('AND to XOR');
    const and = new ANDGate(0);
    const xor = new XORGate(1);
    circuit.components.push(and, xor);
    and.attachOutputPort(circuit.components, 0, 1, 0);
    and.receiveInput(0, 1);
    xor.receiveInput(1, 0);
    circuit.nextStep();
    assert.equal(xor.inputPorts[0].readyToBeProcessed, false);
    and.receiveInput(1, 1);
    circuit.nextStep();
    assert.equal(xor.outputPorts[0].value, 1);
    assert.ok(and.inputPorts.every(port => !port.readyToBeProcessed));
    assert.ok(xor.inputPorts.every(port => !port.readyToBeProcessed));
});

test('nextStep skips incomplete inputs and processes other ready components', () => {
    const circuit = new Circuit('test');
    const waiting = new XORGate(0);
    const ready = new XORGate(1);
    circuit.components.push(waiting, ready);
    waiting.receiveInput(0, 1);
    ready.receiveInput(0, 1);
    ready.receiveInput(1, 0);
    circuit.nextStep();
    assert.equal(waiting.inputPorts[0].readyToBeProcessed, true);
    assert.equal(ready.outputPorts[0].value, 1);
    assert.ok(ready.inputPorts.every(port => !port.readyToBeProcessed));
    circuit.nextStep();
    assert.equal(ready.outputPorts[0].value, 1);
    waiting.receiveInput(1, 1);
    circuit.nextStep();
    assert.equal(waiting.outputPorts[0].value, 0);
    assert.ok(waiting.inputPorts.every(port => !port.readyToBeProcessed));
});

test('nextStep propagates to later components in list order', () => {
    const circuit = new Circuit('chain');
    const first = new XORGate(0);
    const second = new XORGate(1);
    circuit.components.push(first, second);
    first.attachOutputPort(circuit.components, 0, 1, 0);
    first.receiveInput(0, 1);
    first.receiveInput(1, 0);
    second.receiveInput(1, 1);
    circuit.nextStep();
    assert.equal(second.outputPorts[0].value, 0);
    assert.ok(second.inputPorts.every(port => !port.readyToBeProcessed));
});

test('invalid connections do not modify ports', () => {
    const source = new Component('source', 0, 0, 1);
    const target = new Component('target', 1, 1, 0);
    const components = [source, target];
    const originalSourceTarget = source.outputPorts[0].targetID;
    const originalTargetSource = target.inputPorts[0].targetID;
    const oldError = console.error;
    console.error = () => {};
    try {
        source.attachOutputPort(components, 1, 1, 0);
        source.attachOutputPort(components, 0, 1, 1);
        source.attachOutputPort(components, 0, 2, 0);
        assert.equal(source.outputPorts.length, 1);
        assert.equal(source.outputPorts[0].targetID, originalSourceTarget);
        assert.equal(target.inputPorts[0].targetID, originalTargetSource);
    } finally {
        console.error = oldError;
    }
});

test('Switch sends its state to the connected component', () => {
    // 1. PREPARE
    const sw = new Switch(0, 1);
    const sink = new Component('sink', 1, 1, 0);
    const components = [sw, sink];
    sw.attachOutputPort(components, 0, 1, 0);

    // 2. ACT
    sw.process(components);

    // 3. CHECK
    assert.equal(sw.componentName, 'Switch');
    assert.equal(sw.outputPorts[0].value, 1);
    assert.equal(sink.inputPorts[0].value, 1);
    assert.equal(sink.inputPorts[0].readyToBeProcessed, true);
});

test('Switch toggles between off and on', () => {
    // PREPARE: a switch created without a starting state
    const sw = new Switch(0);

    // CHECK: it should start off
    assert.equal(sw.isOn, 0);

    // ACT + CHECK: one toggle turns it on
    sw.toggle();
    assert.equal(sw.isOn, 1);

    // ACT + CHECK: a second toggle turns it off again
    sw.toggle();
    assert.equal(sw.isOn, 0);
});
