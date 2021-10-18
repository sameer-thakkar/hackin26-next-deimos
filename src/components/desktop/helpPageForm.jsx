import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { Container, ContainerItem } from '@headout/aer';
import FormInputs from './helpPageFormInputs';
import FormRadios from 'Components/common/helpPageFormRadios';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';
import { strings } from 'Constants/strings';
import LH2 from 'Components/common/localizedTags/localizedHeading2';

const FormWrapper = styled.section`
	.help-page-heading {
		position: relative;

		.error-message {
			color: ${colors.WARNING_RED};
			font-size: 1.78rem;
			display: block;
			margin-top: 1.78rem;
		}
	}

	.modify-booking-cta {
		background-color: ${colors.CYAN};
		padding: 1.78rem 0;
		width: 24rem;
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

	.line-break {
		background-color: ${colors.GREY.DA};
		color: ${colors.GREY.DA};
		margin-top: 6em;
	}

	.mt-56 {
		margin-top: 7.56rem;
	}

	.mt-48 {
		margin-top: 5.34rem;
	}
`;

const Form = ({
	handleSubmit,
	bookingIdExists,
	handleHelperLineClick,
	emailError,
	userValidated,
	handleRadioClick,
	selectedFlow,
	submitButtonText,
	helperLineText,
	errorMessage,
	handleBlur,
	email,
	bookingId,
	handleInputChange,
}) => (
	<FormWrapper>
		<Container direction='col'>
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
					bookingIdExists={bookingIdExists}
					email={email}
					bookingId={bookingId}
					handleInputChange={(val, component) =>
						handleInputChange(val, component)
					}
					handleBlur={component => handleBlur(component)}
				/>
			)}
			<ContainerItem size='2'>
				<button
					className={`modify-booking-cta ${
						userValidated ? `mt-48` : `mt-56`
					}`}
					onClick={handleSubmit}
				>
					{submitButtonText}
				</button>
			</ContainerItem>
			<ContainerItem size='1'>
				<button
					className='modify-booking-line-cta'
					onClick={handleHelperLineClick}
				>
					{helperLineText}
				</button>
			</ContainerItem>
			<hr className='line-break' />
		</Container>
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
	errorMessage: PropTypes.string,
	email: PropTypes.string,
	bookingId: PropTypes.string,
	handleInputChange: PropTypes.func,
};

export default Form;
