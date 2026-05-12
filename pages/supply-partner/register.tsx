import { createLegalPolicyGetServerSideProps } from 'Lib/legalPagesGetServerSideProps';

import EmbedTypeform from 'Components/common/embedTypeform';
import Container from 'Components/common/supplyPartnerWrapper';

import HelmetUtilities from 'Utils/helmetUtils';

const getTitle = () => 'Headout - Supply Partner Onboarding';

const supplyPartnerRegistration = () => (
	<>
		{/* @ts-expect-error TS(2322): Type '{ title: string; }' is not assignable to typ... Remove this comment to see the full error message */}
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

export const getServerSideProps = createLegalPolicyGetServerSideProps();

export default supplyPartnerRegistration;
