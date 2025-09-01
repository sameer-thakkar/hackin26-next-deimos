import { useEffect, useRef, useState } from 'react';

import { strings } from '@headout/aqua';
import { Banner, Box, Icon, Link, Text } from '@headout/eevee';
import MinusIcon from '@headout/onix/web/ui/symbols/stroke/Minus';
import PlusIcon from '@headout/onix/web/ui/symbols/stroke/Plus';

import Conditional from 'Components/common/conditional';
import { usePickupContext } from 'Components/common/pickupFieldCheckout/contexts/pickupContext';
import {
	pickupFieldGlobalNotesBannerStyles,
	pickupFieldGlobalNotesCollapsedStyles,
	pickupFieldGlobalNotesContainerStyles,
	pickupFieldGlobalNotesExpanedStyles,
	pickupFieldLinkNoHoverStyles,
} from 'Components/common/pickupFieldCheckout/styles';

const GlobaNotes = ({ isMobile }: { isMobile: boolean }) => {
	const [isExpanded, setIsExpanded] = useState(false);
	const [showReadMore, setShowReadMore] = useState(false);
	const textRef = useRef<any>(null);
	const { pickupLocationField } = usePickupContext();

	useEffect(() => {
		if (textRef.current) {
			const element = textRef.current;
			const lineHeight = parseInt(
				window.getComputedStyle(element).lineHeight,
			);
			const height = element.scrollHeight;
			const lines = Math.ceil(height / lineHeight);
			setShowReadMore(lines > 2);
		}
	}, [textRef.current]);

	const handleReadMore = () => {
		setIsExpanded(!isExpanded);
	};

	const getGlobalNotes = () => {
		if (pickupLocationField?.locationConfig?.note?.content) {
			return pickupLocationField?.locationConfig?.note?.content;
		}

		return null;
	};

	return (
		<Conditional
			if={Boolean(pickupLocationField?.locationConfig?.note?.content)}
		>
			<Box className={pickupFieldGlobalNotesContainerStyles}>
				<Banner
					key={isExpanded ? 'expanded' : 'collapsed'}
					className={pickupFieldGlobalNotesBannerStyles}
					content={
						<Box>
							<Box
								ref={textRef}
								className={
									isExpanded
										? pickupFieldGlobalNotesExpanedStyles
										: pickupFieldGlobalNotesCollapsedStyles
								}
							>
								<Text
									textStyle={
										isMobile ? 'para.small' : 'para.medium'
									}
									color='core.grey.800'
								>
									{getGlobalNotes()}
								</Text>
							</Box>
							<Conditional if={showReadMore}>
								<Link
									as='button'
									size={isMobile ? 'small' : 'regular'}
									text={
										isExpanded
											? strings.PICKUP_FIELD_CHECKOUT
													.GLOBAL_NOTES.READ_LESS
											: strings.PICKUP_FIELD_CHECKOUT
													.GLOBAL_NOTES.READ_MORE
									}
									onClick={handleReadMore}
									underline={false}
									heavy
									className={pickupFieldLinkNoHoverStyles}
									trailingIcon={
										isExpanded ? (
											<Icon svg={MinusIcon} />
										) : (
											<Icon svg={PlusIcon} />
										)
									}
								/>
							</Conditional>
						</Box>
					}
					size='small'
					icon={false}
				/>
			</Box>
		</Conditional>
	);
};

export default GlobaNotes;
