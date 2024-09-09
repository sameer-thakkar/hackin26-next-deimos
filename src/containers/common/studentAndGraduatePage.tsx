import Script from 'next/script';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import HelmetUtilities from 'Utils/helmetUtils';

import { STUDENTBEANS_CONNECT_LINK } from 'Constants/constants';

const StyledStudentAndGraduateSection = styled.div`
    max-width: 75rem;
    padding: 1.25rem 0.625rem 1.25rem;
    @media(min-width: 720px) {
        margin: 1.25rem auto 0 auto;
        padding: unset;
    }
}`;

interface Props {
	lang: string;
	helmetFunctions: object;
}
const StudentAndGraduatePageElements = (props: Props) => {
	const { lang, helmetFunctions } = props;
	// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
	const connectLink = STUDENTBEANS_CONNECT_LINK?.[lang ?? 'en'];

	return (
		<>
			<HelmetUtilities {...helmetFunctions} />
			<StyledStudentAndGraduateSection>
				{/* eslint-disable-next-line @next/next/no-sync-scripts */}
				<script
					id='stb_root'
					data-iframe={connectLink}
					data-load='connect'
				/>
				<Script src='https://cdn.studentbeans.com/third-party/all.js' />
			</StyledStudentAndGraduateSection>
		</>
	);
};

export default StudentAndGraduatePageElements;
