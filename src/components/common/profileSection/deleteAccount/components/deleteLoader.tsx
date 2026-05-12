import { css } from '@headout/pixie/css';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

export const DeleteLoadingContainer = () => {
	const intl = useIntlAdapter();
	return (
		<div
			className={container}
			data-qa-marker='delete-account-loading-content'
		>
			<div
				className={loadingAnimation}
				data-qa-marker='delete-account-loading-animation'
			>
				<div className={loader} />
			</div>
			<div
				className={processingTextHeading}
				data-qa-marker='delete-account-loading-title'
			>
				{/* @ts-ignore-next-line. To be fixed by the code owner */}
				{intl.t('PROCESSING')}
			</div>
			<div
				className={doNotCloseText}
				data-qa-marker='delete-account-loading-message'
			>
				{/* @ts-ignore-next-line. To be fixed by the code owner */}
				{intl.t('DO_NOT_CLOSE')}
			</div>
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

const loader = css({
	height: '2.5rem',
	width: '2.5rem',
	borderRadius: '50%',
	border: `4px solid`,
	borderColor: 'core.grey.400',
	borderTopColor: 'core.primary.black',
	animation: 'spinAnimation 1s infinite',
});

const processingTextHeading = css({
	textStyle: 'heading.medium',
	color: 'Color/Semantic/Text/grey-1',
	fontWeight: 'Font/Font Weight/600',
	marginTop: '16px',
	textAlign: 'center',
});

const doNotCloseText = css({
	textStyle: 'para.regular',
	color: 'Color/Semantic/Text/grey-2',
	fontWeight: 'Font/Font Weight/300',
	marginTop: '8px',
	textAlign: 'center',
});

const loadingAnimation = css({
	alignContent: 'center',
	display: 'flex',
});
