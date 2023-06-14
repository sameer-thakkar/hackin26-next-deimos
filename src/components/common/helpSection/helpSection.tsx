import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { strings } from 'Constants/strings';

const HelpSection = ({ className, language }: any) => {
	const languageSlug = language ? `/${language}` : '';
	return (
		<LP className={className}>
			{strings.VOUCHER.COMMON_HELP_NOTE}{' '}
			<a href={`${languageSlug}/help/`} target='_blank' rel='noreferrer'>
				<LSpan>{strings.VOUCHER.COMMON_HELP_CENTER}</LSpan>
			</a>
		</LP>
	);
};

export default HelpSection;
