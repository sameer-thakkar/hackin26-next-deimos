import type React from 'react';
import { useGetAndSetExperiments } from 'src/hooks/useGetSetExperiment';

const ExperimentProvider: React.FC<{ children: React.ReactNode }> = ({
	children,
}) => {
	useGetAndSetExperiments();
	return children;
};

export default ExperimentProvider;
