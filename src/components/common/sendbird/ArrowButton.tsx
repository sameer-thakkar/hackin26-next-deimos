import LoadingDots from 'Assets/svg/loadingDots';

import { ArrowButtonDisabled } from './assets/svgs/ArrowButtonDisabled';
import { ArrowButtonEnabled } from './assets/svgs/ArrowButtonEnabled';
import { ArrowButtonEnabledContainer, ArrowButtonLoading } from './styles';

interface IArrowButton {
	loading?: boolean;
	onClick?: () => void;
	disabled?: boolean;
}

export const ArrowButton: React.FC<IArrowButton> = props => {
	const { disabled, onClick, loading } = props;

	if (loading) {
		return (
			<ArrowButtonLoading>
				<LoadingDots height={30} width={20} />
			</ArrowButtonLoading>
		);
	}

	if (disabled) {
		return <ArrowButtonDisabled />;
	}

	return (
		<ArrowButtonEnabledContainer>
			<ArrowButtonEnabled onClick={onClick} />
		</ArrowButtonEnabledContainer>
	);
};
