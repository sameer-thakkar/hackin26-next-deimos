import Link from 'next/link';

import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { strings } from 'Constants/strings';

interface DeleteErrorContainerProps {
	onClose: () => void;
}

export const DeleteErrorContainer = ({
	onClose,
}: DeleteErrorContainerProps) => {
	return (
		<div className={container}>
			<div className={failedHeadingText}>{strings.REQUEST_FAILED}</div>
			<div className={failedSubText}>
				{strings.WERE_DELETION_INITIATE_REQUEST.split(
					strings.FT_PRIVACY_MAIL,
				).map((part: string, index: number, array: string[]) => (
					<>
						{part}
						{index < array.length - 1 && (
							<Link
								className={linkText}
								href={`mailto:${strings.FT_PRIVACY_MAIL}`}
							>
								{strings.FT_PRIVACY_MAIL}
							</Link>
						)}
					</>
				))}
			</div>
			<Button
				as={'button'}
				size='large'
				variant='primary'
				state={'default'}
				primaryText={strings.GOT_IT}
				btnType='black'
				onClick={onClose}
				className={okayCTA}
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
	textStyle: 'Semantics/Heading/Regular',
	color: 'Color/Semantic/Text/grey-1',
	fontWeight: 'Font/Font Weight/600',
});

const failedSubText = css({
	textStyle: 'Semantics/Para/Regular',
	color: 'Color/Semantic/Text/grey-2',
	fontWeight: 'Font/Font Weight/300',
	marginTop: '8px',
});

const linkText = css({
	textStyle: 'Semantics/UI Label/Underline/Regular (Heavy)',
	color: '#E5006E',
});
