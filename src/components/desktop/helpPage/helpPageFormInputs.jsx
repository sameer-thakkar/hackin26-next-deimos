import React from 'react';
import PropTypes from 'prop-types';
import { Container, FormElement, Input, ContainerItem } from '@headout/aer';
import { HELP_PAGE } from 'Constants/constants';

const FormInputs = props => {
	const {
		handleBlur,
		error,
		bookingIdExists,
		email,
		bookingId,
		handleInputChange,
	} = props;

	return (
		<Container tailwind='pt-6'>
			<ContainerItem width='1/3'>
				<FormElement title='Email' size='full'>
					<Input
						color='teal'
						isError={error.email}
						placeholder=''
						size='full'
						handleChange={val =>
							handleInputChange(val, HELP_PAGE.INPUT.EMAIL)
						}
						handleBlur={() => handleBlur(HELP_PAGE.INPUT.EMAIL)}
						value={email}
					/>
				</FormElement>
			</ContainerItem>
			{bookingIdExists && (
				<ContainerItem width='1/3'>
					<FormElement title='Booking ID' size='full' tailwind='ml-6'>
						<Input
							color='teal'
							placeholder='XXXX-XXX'
							size='full'
							handleChange={val =>
								handleInputChange(
									val,
									HELP_PAGE.INPUT.BOOKINGID,
								)
							}
							handleBlur={() =>
								handleBlur(HELP_PAGE.INPUT.BOOKINGID)
							}
							value={bookingId}
						/>
					</FormElement>
				</ContainerItem>
			)}
		</Container>
	);
};

FormInputs.propTypes = {
	handleBlur: PropTypes.func.isRequired,
	error: PropTypes.object.isRequired,
	bookingIdExists: PropTypes.bool.isRequired,
	email: PropTypes.string.isRequired,
	bookingId: PropTypes.string.isRequired,
	handleInputChange: PropTypes.func.isRequired,
};

export default FormInputs;
