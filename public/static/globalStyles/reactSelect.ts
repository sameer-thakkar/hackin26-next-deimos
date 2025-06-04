/* eslint-disable no-restricted-imports */
import { createGlobalStyle } from 'styled-components';

export const ReactSelectStyles = createGlobalStyle`
    .react-select__indicator {
     padding-left: 6px !important;
     padding-right: 15px !important;
    }
    .react-select__indicator img {
        height: 12px;
        width: 12px;
    }
    .react-select__value-container {
        padding-left: 15px !important;
    }
    .react-select__control {
        font-feature-settings: "tnum" on, "lnum" on, "ss04" on;
        border-radius: 4px !important;
        color: #545454 !important;
        font-family: halyard-text, sans-serif;
        font-size: 15px;
        font-style: normal;
        font-weight: 300;
        height: auto !important;
        line-height: 20px;
        margin-left: auto;
        outline: none;
    }
    .react-select__control.react-select__control.react-select__control {
        border-color: #e2e2e2;
    }
    .react-select__control--is-focused {
        border-color: #e2e2e2 !important;
    }
    .react-select__value-container.react-select__value-container > input {
        width: 0;
    }
    .react-select__control--menu-is-open .react-select__indicator svg {
        transform: rotate(180deg);
    }
    .react-select__single-value.react-select__single-value {
        box-sizing: border-box;
        color: #444 !important;
        margin: unset;
        max-width: unset;
        min-width: 20px;
        overflow: unset;
        position: unset;
        text-overflow: unset;
        top: unset;
        transform: unset;
        white-space: unset;
        width: 97%;
    }
    .react-select__input input {
        left: 14px;
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
    }
    .react-select__value-container.react-select__value-container {
        padding: 14px 8px;
    }
    .react-select__option {
        font-feature-settings: "tnum" on, "lnum" on, "ss04" on;
        color: #444 !important;
        font-family: halyard-text, sans-serif;
        font-size: 15px;
        font-style: normal;
        font-weight: 300;
        line-height: 20px;
        padding: 8px 16px;
    }
    .react-select__option--is-disabled {
        color: #bababa !important;
    }
    .react-select__menu {
        font-size: 16px !important;
        text-align: left !important;
    }
    .react-select__option--is-focused {
        background: #ebebeb !important;
    }
    .react-select__option--is-selected {
        background: #fff !important;
    }
    .react-select__indicator-separator {
        display: none;
    }
    .country-list:active, .form-control:active, .react-select__control--is-focused, .react-tel-input:active {
        box-shadow: none !important;
        outline: none !important;
    }
    .react-select-error .react-select__control {
        border: 1px solid #ec1943;
    }
`;
