import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

const HelpSection = ({ className, language }: any) => {
	const intl = useIntlAdapter();
	const languageSlug = language ? `/${language}` : '';
	return (
		<LP testId='qaid-help-note' className={className}>
			{intl.t('VOUCHER.COMMON_HELP_NOTE')}{' '}
			<a
				href={`${languageSlug}/help/`}
				target='_blank'
				rel='noreferrer'
				data-testid='qaid-help-link'
			>
				<LSpan>{intl.t('VOUCHER.COMMON_HELP_CENTER')}</LSpan>
			</a>
		</LP>
	);
};

export default HelpSection;
