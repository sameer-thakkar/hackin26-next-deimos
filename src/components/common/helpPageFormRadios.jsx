import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { HELP_PAGE } from 'Constants/constants';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';
import { strings } from 'Constants/strings';

const RadioWrapper = styled.div`
	display: grid;
	justify-content: left;
	grid-row-gap: 2.67rem;
	margin-top: 5.34rem;

	.help-page-radio-row {
		display: inherit;
		grid-template-columns: 1fr 1fr;
		justify-content: left;
		grid-column-gap: 9.34rem;

		.help-page-radio {
			display: inherit;
			grid-template-columns: auto auto;
			justify-content: left;
			grid-column-gap: 1.34rem;
			align-items: center;
			cursor: pointer;

			.circle {
				height: 1.78rem;
				color: ${colors.CHARCOAL};
				width: 1.78rem;
				border: 1px solid;
				border-radius: 100%;
				position: relative;

				&.active {
					color: ${colors.CYAN};
				}

				&.active::after {
					content: '';
					position: absolute;
					top: 50%;
					left: 50%;
					transform: translate(-50%, -50%);
					height: 50%;
					width: 50%;
					background: ${colors.CYAN};
					border-radius: 100%;
				}
			}

			.radio-input {
				font-family: ${fonts.AVENIR};
				font-size: 1.78rem;
				line-height: 1.78rem;

				&.active {
					color: ${colors.CYAN};
				}
			}
		}
	}

	@media (max-width: 768px) {
		grid-row-gap: 0;
		margin-top: 4.8rem;

		.help-page-radio-row {
			grid-template-columns: unset;

			.help-page-radio {
				margin-bottom: 2.4rem;

				.radio-input {
					.circle {
						height: 1.4rem;
						width: 1.4rem;
					}
				}

				p {
					font-size: 1.6rem;
					line-height: 1.6rem;
					color: ${colors.CHARCOAL};
				}
			}
		}
	}
`;

const HelpPageFormRadios = ({ handleRadioClick, checkedRadio }) => (
	<RadioWrapper>
		<div className='help-page-radio-row'>
			<div
				className='help-page-radio'
				onClick={() => handleRadioClick(HELP_PAGE.BOOKING_FLOW.RESEND)}
			>
				<div
					className={`circle ${
						checkedRadio === HELP_PAGE.BOOKING_FLOW.RESEND
							? 'active'
							: ''
					}`}
				/>
				<p
					className={`radio-input ${
						checkedRadio === HELP_PAGE.BOOKING_FLOW.RESEND
							? 'active'
							: ''
					}`}
				>
					{strings.HELP_PAGE.RESEND_TICKETS}
				</p>
			</div>
			<div
				className='help-page-radio'
				onClick={() =>
					handleRadioClick(HELP_PAGE.BOOKING_FLOW.CHECK_STATUS)
				}
			>
				<div
					className={`circle ${
						checkedRadio === HELP_PAGE.BOOKING_FLOW.CHECK_STATUS
							? 'active'
							: ''
					}`}
				/>
				<p
					className={`radio-input ${
						checkedRadio === HELP_PAGE.BOOKING_FLOW.CHECK_STATUS
							? 'active'
							: ''
					}`}
				>
					{strings.HELP_PAGE.CHECK_STATUS}
				</p>
			</div>
		</div>
		<div className='help-page-radio-row'>
			<div
				className='help-page-radio'
				onClick={() =>
					handleRadioClick(HELP_PAGE.BOOKING_FLOW.CANCEL_RESERVATION)
				}
			>
				<div
					className={`circle ${
						checkedRadio ===
						HELP_PAGE.BOOKING_FLOW.CANCEL_RESERVATION
							? 'active'
							: ''
					}`}
				/>
				<p
					className={`radio-input ${
						checkedRadio ===
						HELP_PAGE.BOOKING_FLOW.CANCEL_RESERVATION
							? 'active'
							: ''
					}`}
				>
					{strings.HELP_PAGE.CANCEL_RESERVATION}
				</p>
			</div>
			<div
				className='help-page-radio'
				onClick={() =>
					handleRadioClick(HELP_PAGE.BOOKING_FLOW.MODIFY_RESERVATION)
				}
			>
				<div
					className={`circle ${
						checkedRadio ===
						HELP_PAGE.BOOKING_FLOW.MODIFY_RESERVATION
							? 'active'
							: ''
					}`}
				/>
				<p
					className={`radio-input ${
						checkedRadio ===
						HELP_PAGE.BOOKING_FLOW.MODIFY_RESERVATION
							? 'active'
							: ''
					}`}
				>
					{strings.HELP_PAGE.MODIFY_RESERVATION}
				</p>
			</div>
		</div>
	</RadioWrapper>
);

HelpPageFormRadios.propTypes = {
	handleRadioClick: PropTypes.func,
	checkedRadio: PropTypes.string,
};

export default HelpPageFormRadios;
