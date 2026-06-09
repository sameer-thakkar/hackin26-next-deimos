import { useAppSelector } from 'Hooks/useAppSelector';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentPage } from 'Utils/stateUtils';
import { replaceNotAlphaNumbericWithHyphen } from 'Utils/stringUtils';

import { blockComponents } from './constants';

const Blocks = ({ blocks, variant }: any) => {
	const isMobile = !PlatformUtils.isDesktop();
	const currentPage = useAppSelector(state => getCurrentPage(state));

	const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0;
	if (!hasBlocks) return null;

	return (
		<>
			{blocks.map(block => {
				const { blockType, hideBlock } = block;
				const kebabBlockName = replaceNotAlphaNumbericWithHyphen(
					blockType as string,
				);

				const shouldDisplay = !hideBlock;
				const commonProps = { isMobile, currentPage, variant };

				if (
					blockType &&
					blockType in blockComponents &&
					shouldDisplay
				) {
					const Block =
						blockComponents?.[
							blockType as keyof typeof blockComponents
						];

					if (Block) {
						return (
							<Block
								className={kebabBlockName}
								{...block}
								key={block.id}
								{...commonProps}
							/>
						);
					}
				}
				return null;
			})}
		</>
	);
};

export default Blocks;
