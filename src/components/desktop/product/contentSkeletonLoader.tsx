import styled, { css } from 'styled-components';

import colors from 'Static/typography/colors';

const SkeletonShineAnimation = css`
	animation: skeleton-shine 1.8s linear infinite forwards;
	background: linear-gradient(90deg, #e6e5e5 25%, #f9f7f7 50%, #e6e5e5 75%);
	background-size: 200% 100%;
	@keyframes skeleton-shine {
		0% {
			background-position: 200% 0;
		}
		100% {
			background-position: -200% 0;
		}
	}
`;

const Layout = styled.div`
	display: grid;
	grid-template-columns: 89.3rem auto;
	grid-template-rows: auto 1fr;
	grid-template-areas:
		'top sidebar'
		'details sidebar';
	margin-bottom: 4rem;
`;

const TopWrapper = styled.div`
	grid-area: top;
`;

const Sidebar = styled.div`
	grid-area: sidebar;
	justify-self: flex-end;
	background: ${colors.SKELETON_GREY};
	width: 28.2rem;
	height: 42rem;
	border-radius: 0.8rem;
	${SkeletonShineAnimation};
`;

const Details = styled.div`
	grid-area: details;
	margin: 2.4rem 0;
	display: flex;
	flex-direction: column;
	gap: 2.4rem;
	height: 380rem;
`;

const ContentLong = styled.div`
	background: ${colors.SKELETON_GREY};
	height: 4.8rem;
	border-radius: 0.8rem;
	${SkeletonShineAnimation};
`;

const ContentShort = styled.div`
	background: ${colors.SKELETON_GREY};
	height: 4.8rem;
	border-radius: 0.8rem;
	width: 50%;
	${SkeletonShineAnimation};
`;

const Header = styled.div`
	background: ${colors.SKELETON_GREY};
	height: 7.8rem;
	margin-bottom: 2.4rem;
	border-radius: 0.8rem;
	${SkeletonShineAnimation};
`;

const Banner = styled.div`
	background: ${colors.SKELETON_GREY};
	height: 42rem;
	border-radius: 0.8rem;
	${SkeletonShineAnimation};
`;

const ContentSkeletonLoader = () => {
	return (
		<Layout>
			<TopWrapper>
				<Header />
				<Banner />
			</TopWrapper>

			<Details>
				<ContentLong />
				<ContentShort />
				<ContentLong />
				<ContentShort />
			</Details>

			<Sidebar />
		</Layout>
	);
};

export default ContentSkeletonLoader;
