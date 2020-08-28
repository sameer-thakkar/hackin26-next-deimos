import styled from 'styled-components';
import HelmetUtilities from 'Utils/helmetUtils';
import EmbedTypeform from 'Components/common/embedTypeform';

const Container = styled.div`
	position: absolute;
	left: 0;
	right: 0;
	bottom: 0;
	top: 0;
	border: 0;
`;

const getTitle = () => 'Headout - Supply Partner Onboarding';

const supplyPartnerRegistration = () => (
	<>
		<HelmetUtilities title={getTitle()} />
		<EmbedTypeform />
		<Container>
			<iframe
				title='supply-partner-registration-form'
				id='typeform-full'
				width='100%'
				height='100%'
				frameBorder='0'
				allow='camera; microphone; autoplay; encrypted-media;'
				src='https://form.typeform.com/to/OJVuPbPJ'
			/>
		</Container>
	</>
);

export default supplyPartnerRegistration;
