import classNames from 'classnames';

import { Button, Icon, Text } from '@headout/eevee';
import HourGlass from '@headout/onix/web/category/boosters/HourGlass';
import SparkGreenFilled from '@headout/onix/web/category/boosters/SparkGreenFilled';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { FLEXI_CANCELLATION_SHIELD_SVG_URL } from 'Components/common/flexibleCancellation/constants';
import {
	boostersContainerStyles,
	buttonContainerStyles,
	cancellationInfoListStyles,
	cancellationLayoutStyle,
} from 'Components/common/flexibleCancellation/flexibleCancellationInfo/style';
import Image from 'Components/common/image';

import { strings } from 'Constants/strings';

type TSaveCardDetailsInfoProps = {
	isMobile: boolean;
	onRequestClose?: () => void;
};

export const SaveCardDetailsInfo = ({
	isMobile,
	onRequestClose,
}: TSaveCardDetailsInfoProps) => {
	return (
		<div className={cancellationLayoutStyle}>
			<Image
				src={FLEXI_CANCELLATION_SHIELD_SVG_URL}
				alt='flexi-cancellation-shield'
				width={70}
				height={65.55}
			/>

			<Text textStyle='Semantics/Heading/Medium'>
				{strings.SAVED_CARDS.INFO.TEXT}
			</Text>

			<div className={boostersContainerStyles}>
				<span>
					<Icon svg={HourGlass} width={16} />
					<Text
						textStyle='Semantics/Subheading/Small'
						color='semantic.surface.dark.success.2'
					>
						{strings.SAVED_CARDS.INFO.SAFE_AND_TRUSTED}
					</Text>
				</span>
				<span>
					<Icon svg={SparkGreenFilled} width={16} />
					<Text
						textStyle='Semantics/Subheading/Small'
						color='semantic.surface.dark.success.2'
					>
						{strings.SAVED_CARDS.INFO.FASTER_CHECKOUT}
					</Text>
				</span>
			</div>

			<Conditional if={!isMobile}>
				<Text
					textStyle='Semantics/UI Label/Large (Heavy)'
					color='semantic.text.grey.2'
					marginTop='space.16'
				>
					{strings.SAVED_CARDS.CHECKBOX.KNOW_MORE}
				</Text>
			</Conditional>

			<ul className={cancellationInfoListStyles}>
				<li>{strings.SAVED_CARDS.INFO.SUBTEXT1}</li>
				<li>{strings.SAVED_CARDS.INFO.SUBTEXT2}</li>
			</ul>

			<div className={classNames(buttonContainerStyles, buttonStyles)}>
				<Button
					variant='primary'
					size='medium'
					as='button'
					primaryText={strings.OKAY}
					btnType='black'
					onClick={onRequestClose}
				/>
			</div>
		</div>
	);
};

const buttonStyles = css({
	boxShadow: 'none',
});
