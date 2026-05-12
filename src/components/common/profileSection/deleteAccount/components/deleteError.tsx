import { Fragment } from 'react';
import Link from 'next/link';

import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

interface DeleteErrorContainerProps {
	onClose: () => void;
}

export const DeleteErrorContainer = ({
	onClose,
}: DeleteErrorContainerProps) => {
	const intl = useIntlAdapter();
	return (
		<div
			className={container}
			data-qa-marker='delete-account-error-content'
		>
			<div
				className={failedHeadingText}
				data-qa-marker='delete-account-error-title'
			>
				{intl.t('REQUEST_FAILED')}
			</div>
			<div
				className={failedSubText}
				data-qa-marker='delete-account-error-message'
			>
				{intl
					.t('WERE_DELETION_INITIATE_REQUEST')
					.split(intl.t('FT_PRIVACY_MAIL'))
					.map((part: string, index: number, array: string[]) => (
						<Fragment key={`${index}-${part.slice(0, 24)}`}>
							{part}
							{index < array.length - 1 && (
								<Link
									prefetch={false}
									className={linkText}
									href={`mailto:${intl.t('FT_PRIVACY_MAIL')}`}
									data-qa-marker='delete-account-privacy-email'
								>
									{intl.t('FT_PRIVACY_MAIL')}
								</Link>
							)}
						</Fragment>
					))}
			</div>
			<Button
				as={'button'}
				size='large'
				variant='primary'
				state={'default'}
				primaryText={intl.t('GOT_IT')}
				btnType='black'
				onClick={onClose}
				className={okayCTA}
				data-qa-marker='delete-account-error-button'
			/>
		</div>
	);
};

const container = css({
	width: '420px',
	maxHeight: '182px',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'flex-start',
	justifyContent: 'center',
});

const okayCTA = css({ marginTop: '32px' });

const failedHeadingText = css({
	textStyle: 'heading.regular',
	color: 'Color/Semantic/Text/grey-1',
	fontWeight: 'Font/Font Weight/600',
});

const failedSubText = css({
	textStyle: 'para.regular',
	color: 'Color/Semantic/Text/grey-2',
	fontWeight: 'Font/Font Weight/300',
	marginTop: '8px',
});

const linkText = css({
	textStyle: 'ui.label.underline.regular.heavy',
	color: '#E5006E',
});
