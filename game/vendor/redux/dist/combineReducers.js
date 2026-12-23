"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = combineReducers;
const actionTypes_1 = __importDefault(require("./utils/actionTypes"));
const isPlainObject_1 = __importDefault(require("./utils/isPlainObject"));
const warning_1 = __importDefault(require("./utils/warning"));
const kindOf_1 = require("./utils/kindOf");
function getUnexpectedStateShapeWarningMessage(inputState, reducers, action, unexpectedKeyCache) {
    const reducerKeys = Object.keys(reducers);
    const argumentName = action && action.type === actionTypes_1.default.INIT
        ? 'preloadedState argument passed to createStore'
        : 'previous state received by the reducer';
    if (reducerKeys.length === 0) {
        return ('Store does not have a valid reducer. Make sure the argument passed ' +
            'to combineReducers is an object whose values are reducers.');
    }
    if (!(0, isPlainObject_1.default)(inputState)) {
        return (`The ${argumentName} has unexpected type of "${(0, kindOf_1.kindOf)(inputState)}". Expected argument to be an object with the following ` +
            `keys: "${reducerKeys.join('", "')}"`);
    }
    const unexpectedKeys = Object.keys(inputState).filter(key => !reducers.hasOwnProperty(key) && !unexpectedKeyCache[key]);
    unexpectedKeys.forEach(key => {
        unexpectedKeyCache[key] = true;
    });
    if (action && action.type === actionTypes_1.default.REPLACE)
        return;
    if (unexpectedKeys.length > 0) {
        return (`Unexpected ${unexpectedKeys.length > 1 ? 'keys' : 'key'} ` +
            `"${unexpectedKeys.join('", "')}" found in ${argumentName}. ` +
            `Expected to find one of the known reducer keys instead: ` +
            `"${reducerKeys.join('", "')}". Unexpected keys will be ignored.`);
    }
}
function assertReducerShape(reducers) {
    Object.keys(reducers).forEach(key => {
        const reducer = reducers[key];
        const initialState = reducer(undefined, { type: actionTypes_1.default.INIT });
        if (typeof initialState === 'undefined') {
            throw new Error(`The slice reducer for key "${key}" returned undefined during initialization. ` +
                `If the state passed to the reducer is undefined, you must ` +
                `explicitly return the initial state. The initial state may ` +
                `not be undefined. If you don't want to set a value for this reducer, ` +
                `you can use null instead of undefined.`);
        }
        if (typeof reducer(undefined, {
            type: actionTypes_1.default.PROBE_UNKNOWN_ACTION()
        }) === 'undefined') {
            throw new Error(`The slice reducer for key "${key}" returned undefined when probed with a random type. ` +
                `Don't try to handle '${actionTypes_1.default.INIT}' or other actions in "redux/*" ` +
                `namespace. They are considered private. Instead, you must return the ` +
                `current state for any unknown actions, unless it is undefined, ` +
                `in which case you must return the initial state, regardless of the ` +
                `action type. The initial state may not be undefined, but can be null.`);
        }
    });
}
function combineReducers(reducers) {
    const reducerKeys = Object.keys(reducers);
    const finalReducers = {};
    for (let i = 0; i < reducerKeys.length; i++) {
        const key = reducerKeys[i];
        if (process.env.NODE_ENV !== 'production') {
            if (typeof reducers[key] === 'undefined') {
                (0, warning_1.default)(`No reducer provided for key "${key}"`);
            }
        }
        if (typeof reducers[key] === 'function') {
            finalReducers[key] = reducers[key];
        }
    }
    const finalReducerKeys = Object.keys(finalReducers);
    // This is used to make sure we don't warn about the same
    // keys multiple times.
    let unexpectedKeyCache;
    if (process.env.NODE_ENV !== 'production') {
        unexpectedKeyCache = {};
    }
    let shapeAssertionError;
    try {
        assertReducerShape(finalReducers);
    }
    catch (e) {
        shapeAssertionError = e;
    }
    return function combination(state = {}, action) {
        if (shapeAssertionError) {
            throw shapeAssertionError;
        }
        if (process.env.NODE_ENV !== 'production') {
            const warningMessage = getUnexpectedStateShapeWarningMessage(state, finalReducers, action, unexpectedKeyCache);
            if (warningMessage) {
                (0, warning_1.default)(warningMessage);
            }
        }
        let hasChanged = false;
        const nextState = {};
        for (let i = 0; i < finalReducerKeys.length; i++) {
            const key = finalReducerKeys[i];
            const reducer = finalReducers[key];
            const previousStateForKey = state[key];
            const nextStateForKey = reducer(previousStateForKey, action);
            if (typeof nextStateForKey === 'undefined') {
                const actionType = action && action.type;
                throw new Error(`When called with an action of type ${actionType ? `"${String(actionType)}"` : '(unknown type)'}, the slice reducer for key "${key}" returned undefined. ` +
                    `To ignore an action, you must explicitly return the previous state. ` +
                    `If you want this reducer to hold no value, you can return null instead of undefined.`);
            }
            nextState[key] = nextStateForKey;
            hasChanged = hasChanged || nextStateForKey !== previousStateForKey;
        }
        hasChanged =
            hasChanged || finalReducerKeys.length !== Object.keys(state).length;
        return hasChanged ? nextState : state;
    };
}
