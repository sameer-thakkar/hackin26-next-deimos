/* Node Dependencies */
import Script from 'next/script';
import styled from 'styled-components';

/* Utilities */
import HelmetUtilities from 'Utils/helmetUtils';

/* Constants */
import { STUDENTBEANS_CONNECT_LINK } from 'Constants/constants';

const StyledStudentAndGraduateSection = styled.div`
	max-width: 120rem;
	padding: 2rem 1rem 2rem;
	@media(min-width: 720px) {
		margin: 2rem auto 0 auto;
		padding: unset;
	}
}`;

interface Props {
	lang: string;
	helmetFunctions: object;
}
const StudentAndGraduatePageElements = (props: Props) => {
	const { lang, helmetFunctions } = props;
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
