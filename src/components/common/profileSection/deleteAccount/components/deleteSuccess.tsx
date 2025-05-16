import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { strings } from 'Constants/strings';

interface IDeleteSuccessContainerProps {
	onClose: (isDeletionCompleted: boolean) => void;
}

export const DeleteSuccessContainer = ({
	onClose,
}: IDeleteSuccessContainerProps) => {
	return (
		<div className={container}>
			<div className={successfulHeadingText}>
				{strings.REQUEST_SUCCESSFUL}
			</div>
			<div className={thankYouText}>
				{strings.ACCOUNT_BE_DAYS_DELETED}
			</div>
			<Button
				as={'button'}
				size='medium'
				variant='primary'
				state={'default'}
				primaryText={strings.GOT_IT}
				btnType='black'
				onClick={() => onClose(true)}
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

const successfulHeadingText = css({
	textStyle: 'Semantics/Heading/Medium',
	color: 'Color/Semantic/Text/grey-1',
});

const thankYouText = css({
	textStyle: 'Semantics/Para/Regular',
	color: 'Color/Semantic/Text/grey-2',
	marginTop: '4px',
	marginBottom: '22px',
});
