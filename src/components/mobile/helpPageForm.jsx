import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import FormInputs from 'Components/mobile/helpPageFormInputs';
import FormRadios from 'Components/common/helpPageFormRadios';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import { strings } from 'Constants/strings';
import LH2 from 'Components/common/localizedTags/localizedHeading2';

const FormWrapper = styled.section`
	margin-top: 6rem;
	padding-bottom: 2.8rem;
	border-bottom: 1px solid ${colors.GREY.DA};

	.form-wrapper {
		padding: 1.6rem 0;
	}

	.help-page-heading {
		position: relative;

		.error-message {
			color: ${colors.WARNING_RED};
			display: block;
			font-size: 1.6rem;
			margin-top: 1.6rem;
		}
	}

	.modify-booking-cta {
		background-color: ${colors.CYAN};
		padding: 1.78rem 0;
		width: 19.8rem;
		border-radius: 2px;
		font-family: ${fonts.GRAPHIK};
		font-weight: 800;
		font-size: 1.78rem;
		line-height: 1.78rem;
		color: ${colors.WHITE};
		margin-top: 7.56rem;

		&:focus {
			outline: none;
			border: none;
		}
	}

	.modify-booking-line-cta {
		font-size: 1.34rem;
		line-height: 1.34rem;
		letter-spacing: 0.5px;
		text-decoration-line: underline;
		color: ${colors.CYAN};
		margin-top: 2.67rem;
	}

	.help-form-btn-wrapper {
		display: grid;
		grid-template-columns: max-content;

		.modify-booking-cta {
			padding: 1.6rem 0;
			width: 24rem;
			line-height: 1.6rem;
			font-size: 1.6rem;
			margin-top: 0;
			border: none;
			outline: none;
		}

		.modify-booking-line-cta {
			font-size: 1.2rem;
			line-height: 1.2rem;
			letter-spacing: 0.5px;
			margin-top: 2.4rem;
			width: max-content;
			padding: 0;
			border: none;
			background: ${colors.WHITE};
			outline: none;
		}

		.mt-32 {
			margin-top: 3.2rem;
		}

		.mt-56 {
			margin-top: 5.6rem;
		}
	}
`;

const Form = ({
	errorMessage,
	handleSubmit,
	bookingIdExists,
	handleHelperLineClick,
	emailError,
	userValidated,
	handleRadioClick,
	selectedFlow,
	submitButtonText,
	helperLineText,
	handleBlur,
	email,
	bookingId,
	handleInputChange,
}) => (
	<FormWrapper>
		<div className={`form-wrapper`}>
			<section className='help-page-heading'>
				<LH2>
					{userValidated
						? strings.HELP_PAGE.MANAGE_TITLE
						: strings.HELP_PAGE.NEED_HELP_TITLE}
				</LH2>
				<span className='error-message'>{errorMessage}</span>
			</section>
			{userValidated ? (
				<FormRadios
					handleRadioClick={e => handleRadioClick(e)}
					checkedRadio={selectedFlow}
				/>
			) : (
				<FormInputs
					error={emailError}
					handleInputChange={(value, component) =>
						handleInputChange(value, component)
					}
					handleBlur={component => handleBlur(component)}
					bookingIdExists={bookingIdExists}
					email={email}
					bookingId={bookingId}
				/>
			)}
			<div className={`help-form-btn-wrapper`}>
				<button
					className={`modify-booking-cta ${
						userValidated ? `mt-32` : `mt-56`
					}`}
					onClick={handleSubmit}
				>
					{submitButtonText}
				</button>
				<button
					className='modify-booking-line-cta'
					onClick={handleHelperLineClick}
				>
					{helperLineText}
				</button>
			</div>
		</div>
	</FormWrapper>
);

Form.propTypes = {
	handleBlur: PropTypes.func,
	handleSubmit: PropTypes.func,
	error: PropTypes.object,
	bookingIdExists: PropTypes.bool,
	handleHelperLineClick: PropTypes.func,
	userValidated: PropTypes.bool,
	handleRadioClick: PropTypes.func,
	selectedFlow: PropTypes.string,
	submitButtonText: PropTypes.string,
	helperLineText: PropTypes.string,
	email: PropTypes.string,
	bookingId: PropTypes.string,
	handleInputChange: PropTypes.func,
	errorMessage: PropTypes.string,
};

export default Form;
