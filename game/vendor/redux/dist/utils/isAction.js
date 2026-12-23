"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = isAction;
const isPlainObject_1 = __importDefault(require("./isPlainObject"));
function isAction(action) {
    return ((0, isPlainObject_1.default)(action) &&
        'type' in action &&
        typeof action.type === 'string');
}
