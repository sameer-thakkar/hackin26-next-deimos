import { useRouter } from 'next/router';

import {
	ChevronContainer,
	HeaderWrapper,
} from 'Components/common/hopOnHopOff/header/styles';

import { Arrow } from 'Assets/svg/homePage';

const HopOnHopOffHeader = () => {
	const { back } = useRouter();

	return (
		<HeaderWrapper>
			<ChevronContainer onClick={back}>
				<Arrow />
			</ChevronContainer>
		</HeaderWrapper>
	);
};

export default HopOnHopOffHeader;
