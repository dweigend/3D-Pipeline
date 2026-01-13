export type PipelineStep =
	| 'idle'
	| 'uploading'
	| 'generating-image'
	| 'generating-views'
	| 'regenerating-view'
	| 'generating-3d'
	| 'optimizing'
	| 'segmenting'
	| 'complete';

export interface MultiViewUrls {
	front: string;
	right: string;
	back: string;
	left: string;
}

export type MultiViewModel = 'qwen' | 'nano-banana';
export type ViewId = 'front' | 'back' | 'left' | 'right';

export type QueueStatus = 'IN_QUEUE' | 'IN_PROGRESS' | 'COMPLETED' | null;

export type LogType = 'info' | 'success' | 'error' | 'warning';

export interface LogEntry {
	message: string;
	type: LogType;
	timestamp: Date;
}

export type RemeshTopology = 'triangle' | 'quad';

export interface OptimizationOptions {
	polycount: number;
	topology: RemeshTopology;
}

export interface SegmentedPart {
	url: string;
	iouScore: number;
	index: number;
}

export interface PipelineState {
	step: PipelineStep;
	progress: number;
	logs: LogEntry[];
	sourceImageUrl: string | null;
	multiViewUrls: MultiViewUrls | null;
	modelUrl: string | null;
	optimizedModelUrl: string | null;
	optimizationOptions: OptimizationOptions;
	segmentedParts: SegmentedPart[] | null;
	selectedPartIndex: number | null;
	error: string | null;
	queueStatus: QueueStatus;
	selectedModel: MultiViewModel;
}

function createPipelineStore() {
	let state = $state<PipelineState>({
		step: 'idle',
		progress: 0,
		logs: [],
		sourceImageUrl: null,
		multiViewUrls: null,
		modelUrl: null,
		optimizedModelUrl: null,
		optimizationOptions: { polycount: 30000, topology: 'triangle' },
		segmentedParts: null,
		selectedPartIndex: null,
		error: null,
		queueStatus: null,
		selectedModel: 'qwen',
	});

	return {
		get state() {
			return state;
		},

		get step() {
			return state.step;
		},

		get progress() {
			return state.progress;
		},

		get logs() {
			return state.logs;
		},

		get sourceImageUrl() {
			return state.sourceImageUrl;
		},

		get multiViewUrls() {
			return state.multiViewUrls;
		},

		get hasMultiViews() {
			return state.multiViewUrls !== null;
		},

		get modelUrl() {
			return state.modelUrl;
		},

		get error() {
			return state.error;
		},

		get queueStatus() {
			return state.queueStatus;
		},

		get optimizedModelUrl() {
			return state.optimizedModelUrl;
		},

		get optimizationOptions() {
			return state.optimizationOptions;
		},

		get isProcessing() {
			return state.step !== 'idle' && state.step !== 'complete';
		},

		get selectedModel() {
			return state.selectedModel;
		},

		get segmentedParts() {
			return state.segmentedParts;
		},

		get selectedPartIndex() {
			return state.selectedPartIndex;
		},

		get hasSegmentedParts() {
			return state.segmentedParts !== null && state.segmentedParts.length > 0;
		},

		setStep(step: PipelineStep) {
			state.step = step;
			state.error = null;
		},

		setProgress(progress: number, log?: string, type: LogType = 'info') {
			state.progress = Math.min(100, Math.max(0, progress));
			if (log) {
				state.logs = [...state.logs, { message: log, type, timestamp: new Date() }];
			}
		},

		addLog(message: string, type: LogType = 'info') {
			state.logs = [...state.logs, { message, type, timestamp: new Date() }];
		},

		setSourceImage(url: string) {
			state.sourceImageUrl = url;
		},

		setMultiViews(views: MultiViewUrls) {
			state.multiViewUrls = views;
		},

		clearMultiViews() {
			state.multiViewUrls = null;
		},

		updateView(viewId: ViewId, url: string) {
			if (!state.multiViewUrls) return;
			state.multiViewUrls = { ...state.multiViewUrls, [viewId]: url };
		},

		setSelectedModel(model: MultiViewModel) {
			state.selectedModel = model;
		},

		setModel(url: string) {
			state.modelUrl = url;
			state.step = 'complete';
			state.progress = 100;
		},

		setError(error: string) {
			state.error = error;
			state.step = 'idle';
			state.queueStatus = null;
		},

		setQueueStatus(status: QueueStatus, log?: string) {
			state.queueStatus = status;
			if (log) {
				state.logs = [...state.logs, { message: log, type: 'info', timestamp: new Date() }];
			}
		},

		setOptimizedModel(url: string) {
			state.optimizedModelUrl = url;
			state.step = 'complete';
			state.progress = 100;
		},

		setOptimizationOptions(options: Partial<OptimizationOptions>) {
			state.optimizationOptions = { ...state.optimizationOptions, ...options };
		},

		setSegmentedParts(parts: SegmentedPart[], bestIndex: number) {
			state.segmentedParts = parts;
			state.selectedPartIndex = bestIndex;
			state.step = 'complete';
			state.progress = 100;
		},

		selectPart(index: number) {
			state.selectedPartIndex = index;
		},

		clearSegmentedParts() {
			state.segmentedParts = null;
			state.selectedPartIndex = null;
		},

		reset() {
			state = {
				step: 'idle',
				progress: 0,
				logs: [],
				sourceImageUrl: null,
				multiViewUrls: null,
				modelUrl: null,
				optimizedModelUrl: null,
				optimizationOptions: { polycount: 30000, topology: 'triangle' },
				segmentedParts: null,
				selectedPartIndex: null,
				error: null,
				queueStatus: null,
				selectedModel: 'qwen',
			};
		},
	};
}

export const pipeline = createPipelineStore();
