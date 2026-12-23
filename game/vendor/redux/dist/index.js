"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.__DO_NOT_USE__ActionTypes = exports.isPlainObject = exports.isAction = exports.compose = exports.applyMiddleware = exports.bindActionCreators = exports.combineReducers = exports.legacy_createStore = exports.createStore = void 0;
// functions
const createStore_1 = require("./createStore");
Object.defineProperty(exports, "createStore", { enumerable: true, get: function () { return createStore_1.createStore; } });
Object.defineProperty(exports, "legacy_createStore", { enumerable: true, get: function () { return createStore_1.legacy_createStore; } });
const combineReducers_1 = __importDefault(require("./combineReducers"));
exports.combineReducers = combineReducers_1.default;
const bindActionCreators_1 = __importDefault(require("./bindActionCreators"));
exports.bindActionCreators = bindActionCreators_1.default;
const applyMiddleware_1 = __importDefault(require("./applyMiddleware"));
exports.applyMiddleware = applyMiddleware_1.default;
const compose_1 = __importDefault(require("./compose"));
exports.compose = compose_1.default;
const isAction_1 = __importDefault(require("./utils/isAction"));
exports.isAction = isAction_1.default;
const isPlainObject_1 = __importDefault(require("./utils/isPlainObject"));
exports.isPlainObject = isPlainObject_1.default;
const actionTypes_1 = __importDefault(require("./utils/actionTypes"));
exports.__DO_NOT_USE__ActionTypes = actionTypes_1.default;
