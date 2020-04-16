import ScholarshipPage, {
	getCanonicalUrl,
	getMetaDescription,
	getTitle,
} from '../common/scholarshipPage';
import asDesktopServerPage from 'Server/desktop/asDesktopServerPage';

const asScholarshipServerPage = asDesktopServerPage({
	getTitle,
	getMetaDescription,
	getCanonicalUrl,
});
const ScholarshipServerPage = asScholarshipServerPage(ScholarshipPage);

export default ScholarshipServerPage;
