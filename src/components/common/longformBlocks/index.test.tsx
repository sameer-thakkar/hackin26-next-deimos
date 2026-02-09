import { Provider } from 'react-redux';
import { render, screen } from '@testing-library/react';
import { createMockStore } from 'Tests/helper';

import PlatformUtils from 'Utils/platformUtils';

import Blocks from './index';

// Mock PlatformUtils
jest.mock('Utils/platformUtils', () => ({
	isDesktop: jest.fn(),
}));

// Mock the blockComponents
jest.mock('./constants', () => ({
	blockComponents: {
		accordion: jest.fn(({ id, blockType, className }) => (
			<div
				data-testid={`block-${id}`}
				data-blocktype={blockType}
				className={className}
			>
				Accordion Block
			</div>
		)),
		'tab-wrapper': jest.fn(({ id, blockType, className }) => (
			<div
				data-testid={`block-${id}`}
				data-blocktype={blockType}
				className={className}
			>
				TabWrapper Block
			</div>
		)),
		'richtext-block': jest.fn(({ id, blockType, className }) => (
			<div
				data-testid={`block-${id}`}
				data-blocktype={blockType}
				className={className}
			>
				RichText Block
			</div>
		)),
		card: jest.fn(({ id, blockType, className }) => (
			<div
				data-testid={`block-${id}`}
				data-blocktype={blockType}
				className={className}
			>
				Card Block
			</div>
		)),
		'carousel-section': jest.fn(({ id, blockType, className }) => (
			<div
				data-testid={`block-${id}`}
				data-blocktype={blockType}
				className={className}
			>
				CardCarousel Block
			</div>
		)),
		'grid-section': jest.fn(({ id, blockType, className }) => (
			<div
				data-testid={`block-${id}`}
				data-blocktype={blockType}
				className={className}
			>
				CardGrid Block
			</div>
		)),
	},
}));

// Mock getCurrentPage utility
jest.mock('Utils/stateUtils', () => ({
	getCurrentPage: jest.fn(() => 'book'),
}));

const mockStore = createMockStore({
	app: {
		currentPage: 'book',
	},
});

const renderWithProvider = (component: React.ReactElement) => {
	return render(<Provider store={mockStore}>{component}</Provider>);
};

describe('Blocks Component', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		(PlatformUtils.isDesktop as jest.Mock).mockReturnValue(true);
	});

	describe('when blocks prop is invalid', () => {
		it('should render nothing when blocks is null', () => {
			const { container } = renderWithProvider(<Blocks blocks={null} />);
			expect(container.firstChild).toBeNull();
		});

		it('should render nothing when blocks is undefined', () => {
			const { container } = renderWithProvider(
				<Blocks blocks={undefined} />,
			);
			expect(container.firstChild).toBeNull();
		});

		it('should render nothing when blocks is an empty array', () => {
			const { container } = renderWithProvider(<Blocks blocks={[]} />);
			expect(container.firstChild).toBeNull();
		});

		it('should render nothing when blocks is not an array', () => {
			const { container } = renderWithProvider(
				<Blocks blocks={'not-an-array' as any} />,
			);
			expect(container.firstChild).toBeNull();
		});
	});

	describe('when blocks prop is valid', () => {
		it('should render a single block correctly', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'accordion',
					blockData: { title: 'Test Accordion' },
					hideBlock: false,
				},
			];

			renderWithProvider(<Blocks blocks={blocks} />);

			const block = screen.getByTestId('block-block-1');
			expect(block).toBeInTheDocument();
			expect(block).toHaveTextContent('Accordion Block');
			expect(block).toHaveAttribute('data-blocktype', 'accordion');
		});

		it('should render multiple blocks of different types', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'accordion',
					blockData: {},
					hideBlock: false,
				},
				{
					id: 'block-2',
					blockType: 'tab-wrapper',
					blockData: {},
					hideBlock: false,
				},
				{
					id: 'block-3',
					blockType: 'richtext-block',
					blockData: {},
					hideBlock: false,
				},
			];

			renderWithProvider(<Blocks blocks={blocks} />);

			expect(screen.getByTestId('block-block-1')).toBeInTheDocument();
			expect(screen.getByTestId('block-block-2')).toBeInTheDocument();
			expect(screen.getByTestId('block-block-3')).toBeInTheDocument();
		});

		it('should render all supported block types', () => {
			const blocks = [
				{ id: '1', blockType: 'accordion', hideBlock: false },
				{ id: '2', blockType: 'tab-wrapper', hideBlock: false },
				{ id: '3', blockType: 'richtext-block', hideBlock: false },
				{ id: '4', blockType: 'card', hideBlock: false },
				{ id: '5', blockType: 'carousel-section', hideBlock: false },
				{ id: '6', blockType: 'grid-section', hideBlock: false },
			];

			renderWithProvider(<Blocks blocks={blocks} />);

			expect(screen.getByText('Accordion Block')).toBeInTheDocument();
			expect(screen.getByText('TabWrapper Block')).toBeInTheDocument();
			expect(screen.getByText('RichText Block')).toBeInTheDocument();
			expect(screen.getByText('Card Block')).toBeInTheDocument();
			expect(screen.getByText('CardCarousel Block')).toBeInTheDocument();
			expect(screen.getByText('CardGrid Block')).toBeInTheDocument();
		});

		it('should apply kebab-case className to blocks', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'tab-wrapper',
					blockData: {},
					hideBlock: false,
				},
			];

			renderWithProvider(<Blocks blocks={blocks} />);

			const block = screen.getByTestId('block-block-1');
			expect(block).toHaveClass('tab-wrapper');
		});

		it('should pass isMobile prop correctly when on mobile', () => {
			(PlatformUtils.isDesktop as jest.Mock).mockReturnValue(false);

			const blocks = [
				{
					id: 'block-1',
					blockType: 'accordion',
					blockData: {},
					hideBlock: false,
				},
			];

			renderWithProvider(<Blocks blocks={blocks} />);

			// The mock component should have been called with isMobile: true
			const { blockComponents } = require('./constants');
			expect(blockComponents.accordion).toHaveBeenCalledWith(
				expect.objectContaining({
					isMobile: true,
				}),
				expect.anything(),
			);
		});

		it('should pass isMobile prop correctly when on desktop', () => {
			(PlatformUtils.isDesktop as jest.Mock).mockReturnValue(true);

			const blocks = [
				{
					id: 'block-1',
					blockType: 'accordion',
					blockData: {},
					hideBlock: false,
				},
			];

			renderWithProvider(<Blocks blocks={blocks} />);

			// The mock component should have been called with isMobile: false
			const { blockComponents } = require('./constants');
			expect(blockComponents.accordion).toHaveBeenCalledWith(
				expect.objectContaining({
					isMobile: false,
				}),
				expect.anything(),
			);
		});

		it('should pass currentPage prop to blocks', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'accordion',
					blockData: {},
					hideBlock: false,
				},
			];

			renderWithProvider(<Blocks blocks={blocks} />);

			const { blockComponents } = require('./constants');
			expect(blockComponents.accordion).toHaveBeenCalledWith(
				expect.objectContaining({
					currentPage: 'book',
				}),
				expect.anything(),
			);
		});

		it('should pass all block data properties to the block component', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'accordion',
					blockData: { title: 'Test', items: [] },
					hideBlock: false,
					customProp: 'custom-value',
				},
			];

			renderWithProvider(<Blocks blocks={blocks} />);

			const { blockComponents } = require('./constants');
			expect(blockComponents.accordion).toHaveBeenCalledWith(
				expect.objectContaining({
					id: 'block-1',
					blockType: 'accordion',
					blockData: { title: 'Test', items: [] },
					hideBlock: false,
					customProp: 'custom-value',
					className: 'accordion',
					isMobile: false,
					currentPage: 'book',
				}),
				expect.anything(),
			);
		});
	});

	describe('when hideBlock is true', () => {
		it('should not render blocks with hideBlock set to true', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'accordion',
					blockData: {},
					hideBlock: true,
				},
				{
					id: 'block-2',
					blockType: 'card',
					blockData: {},
					hideBlock: false,
				},
			];

			renderWithProvider(<Blocks blocks={blocks} />);

			expect(
				screen.queryByTestId('block-block-1'),
			).not.toBeInTheDocument();
			expect(screen.getByTestId('block-block-2')).toBeInTheDocument();
		});

		it('should render nothing when all blocks have hideBlock set to true', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'accordion',
					blockData: {},
					hideBlock: true,
				},
				{
					id: 'block-2',
					blockType: 'card',
					blockData: {},
					hideBlock: true,
				},
			];

			const { container } = renderWithProvider(
				<Blocks blocks={blocks} />,
			);

			expect(
				container.querySelector('[data-testid]'),
			).not.toBeInTheDocument();
		});
	});

	describe('when blockType is invalid', () => {
		it('should not render blocks with unknown blockType', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'unknown-type',
					blockData: {},
					hideBlock: false,
				},
				{
					id: 'block-2',
					blockType: 'accordion',
					blockData: {},
					hideBlock: false,
				},
			];

			renderWithProvider(<Blocks blocks={blocks} />);

			expect(
				screen.queryByTestId('block-block-1'),
			).not.toBeInTheDocument();
			expect(screen.getByTestId('block-block-2')).toBeInTheDocument();
		});
	});

	describe('edge cases', () => {
		it('should handle blocks with special characters in blockType for className', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'tab-wrapper',
					blockData: {},
					hideBlock: false,
				},
			];

			renderWithProvider(<Blocks blocks={blocks} />);

			const block = screen.getByTestId('block-block-1');
			// The replaceNotAlphaNumbericWithHyphen utility should convert to kebab-case
			expect(block).toHaveClass('tab-wrapper');
		});

		it('should handle blocks with missing id', () => {
			const blocks = [
				{
					blockType: 'accordion',
					blockData: {},
					hideBlock: false,
				} as any,
			];

			// Should not throw error
			expect(() =>
				renderWithProvider(<Blocks blocks={blocks} />),
			).not.toThrow();
		});

		it('should handle blocks with missing blockData', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'accordion',
					hideBlock: false,
				} as any,
			];

			renderWithProvider(<Blocks blocks={blocks} />);

			expect(screen.getByTestId('block-block-1')).toBeInTheDocument();
		});

		it('should maintain block order when rendering', () => {
			const blocks = [
				{ id: 'block-1', blockType: 'accordion', hideBlock: false },
				{ id: 'block-2', blockType: 'card', hideBlock: false },
				{
					id: 'block-3',
					blockType: 'richtext-block',
					hideBlock: false,
				},
			];

			const { container } = renderWithProvider(
				<Blocks blocks={blocks} />,
			);
			const renderedBlocks = container.querySelectorAll(
				'[data-testid^="block-"]',
			);

			expect(renderedBlocks[0]).toHaveAttribute(
				'data-testid',
				'block-block-1',
			);
			expect(renderedBlocks[1]).toHaveAttribute(
				'data-testid',
				'block-block-2',
			);
			expect(renderedBlocks[2]).toHaveAttribute(
				'data-testid',
				'block-block-3',
			);
		});

		it('should filter out invalid blocks and render only valid ones', () => {
			const blocks = [
				{ id: 'block-1', blockType: 'accordion', hideBlock: false },
				{ id: 'block-2', blockType: 'invalid-type', hideBlock: false },
				{ id: 'block-3', blockType: 'card', hideBlock: true },
				{
					id: 'block-5',
					blockType: 'richtext-block',
					hideBlock: false,
				},
			];

			renderWithProvider(<Blocks blocks={blocks} />);

			// Should render block-1 and block-5 only
			expect(screen.getByTestId('block-block-1')).toBeInTheDocument();
			expect(
				screen.queryByTestId('block-block-2'),
			).not.toBeInTheDocument();
			expect(
				screen.queryByTestId('block-block-3'),
			).not.toBeInTheDocument();
			expect(screen.getByTestId('block-block-5')).toBeInTheDocument();
		});
	});

	describe('integration with platform detection', () => {
		it('should correctly determine mobile platform', () => {
			(PlatformUtils.isDesktop as jest.Mock).mockReturnValue(false);

			const blocks = [
				{
					id: 'block-1',
					blockType: 'card',
					blockData: {},
					hideBlock: false,
				},
			];

			renderWithProvider(<Blocks blocks={blocks} />);

			expect(PlatformUtils.isDesktop).toHaveBeenCalled();
		});

		it('should correctly determine desktop platform', () => {
			(PlatformUtils.isDesktop as jest.Mock).mockReturnValue(true);

			const blocks = [
				{
					id: 'block-1',
					blockType: 'card',
					blockData: {},
					hideBlock: false,
				},
			];

			renderWithProvider(<Blocks blocks={blocks} />);

			expect(PlatformUtils.isDesktop).toHaveBeenCalled();
		});
	});
});
