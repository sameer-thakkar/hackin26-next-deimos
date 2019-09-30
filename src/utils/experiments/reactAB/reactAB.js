import Experiment from './reactExperiment';
import Variant from './reactVariant';

// NOTES/TODOS: all apis from now on should have h-sid in the cookie.
// Right now only in fetchCities thunk I am updating cookie but should be done across all thunks.
// Onchoice is the function which is triggered when the choice of variant is made, shouldn't be called multiple times for the same render
// Write util functions for logging ab test.
// Modify sentry logging for node.

exports.Experiment = Experiment;
exports.Variant = Variant;
