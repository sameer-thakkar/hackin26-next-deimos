import ScholarshipPage, {
	getCanonicalUrl,
	getMetaDescription,
	getTitle,
} from '../common/scholarshipPage';
import asMobileServerPage from 'Server/mobile/asMobileServerPage';

const asScholarshipServerPage = asMobileServerPage({
	getTitle,
	getMetaDescription,
	getCanonicalUrl,
});
const ScholarshipServerPage = asScholarshipServerPage(ScholarshipPage);

export default ScholarshipServerPage;
