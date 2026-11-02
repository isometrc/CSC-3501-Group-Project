// This file should contain a series of components that are children of circuit-processor.js's Component class.
// These children should extend the base class to do the following:
// 1. Set the component name and number of input & output ports.
// 2. Extend the process() function to set the values of output ports to the results of acting on the input ports' values.
// 2.5. Ensure that the original Component's process function is called as well.

import { Component, Port } from './circuit-processor.js';