import type { undoSeatDeletionProps } from 'Components/common/seatmapSelectPage/undoSeatDeletion/interface';
import { UndoWrapper } from 'Components/common/seatmapSelectPage/undoSeatDeletion/style';

import { Undo } from 'Assets/svg/mobile/bookingPage';

import { strings } from 'Constants/strings';

const UndoSeatDeletion = ({ onClick, isOnSeatmap }: undoSeatDeletionProps) => {
	return (
		<UndoWrapper isOnSeatmap={isOnSeatmap}>
			<div className='undo-message'>{strings.LTT.SELECTION_CLEARED}</div>
			<div className='undo-cta' onClick={onClick}>
				<Undo />
				{strings.LTT.UNDO}
			</div>
		</UndoWrapper>
	);
};

export default UndoSeatDeletion;
