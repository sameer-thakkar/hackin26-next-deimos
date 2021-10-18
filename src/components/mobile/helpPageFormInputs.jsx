import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { HELP_PAGE } from 'Constants/constants';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

const InputWrapper = styled.div`
	display: grid;
	grid-row-gap: 6rem;
	margin-top: 4.8rem;

	.help-page-input {
		display: inherit;
		grid-row-gap: 2.4rem;
		box-sizing: border-box;
		border-radius: 2px;

		input {
			width: 100%;
			font-size: 1.6rem;
			padding: 1.5rem 1.6rem;
			border: 1px solid ${colors.GREY.DA};

			&:focus {
				outline: none;
				border-color: ${colors.CYAN};
			}

			&.error {
				border-color: ${colors.WARNING_RED};
			}
		}

		label {
			font-family: ${fonts.AVENIR};
			font-style: normal;
			font-weight: 800;
			font-size: 1.6rem;
			line-height: 1.6rem;
			color: ${colors.CHARCOAL};
		}
	}
`;

const FormInputs = ({
	error,
	handleBlur,
	bookingIdExists,
	email,
	bookingId,
	handleInputChange,
}) => (
	<InputWrapper>
		<div className='help-page-input'>
			<label htmlFor='helpPageInput'>Email</label>
			<input
				id='email'
				onBlur={() => handleBlur(HELP_PAGE.INPUT.EMAIL)}
				value={email}
				onChange={e =>
					handleInputChange(e.target.value, HELP_PAGE.INPUT.EMAIL)
				}
				className={error ? 'error' : ''}
			/>
		</div>
		{bookingIdExists && (
			<div className={`help-page-input`}>
				<label htmlFor='helpPageInput'>Booking ID</label>
				<input
					id='bookingId'
					onBlur={() => handleBlur(HELP_PAGE.INPUT.BOOKINGID)}
					placeholder='XXXX-XXX'
					value={bookingId}
					onChange={e =>
						handleInputChange(
							e.target.value,
							HELP_PAGE.INPUT.BOOKINGID,
						)
					}
				/>
			</div>
		)}
	</InputWrapper>
);

FormInputs.propTypes = {
	handleBlur: PropTypes.func,
	error: PropTypes.object,
	bookingIdExists: PropTypes.bool,
	email: PropTypes.string,
	bookingId: PropTypes.string,
	handleInputChange: PropTypes.func,
};

export default FormInputs;
