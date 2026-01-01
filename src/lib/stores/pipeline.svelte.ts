export type PipelineStep =
	| 'idle'
	| 'uploading'
	| 'generating-image'
	| 'generating-3d'
	| 'optimizing'
	| 'complete';

export type QueueStatus = 'IN_QUEUE' | 'IN_PROGRESS' | 'COMPLETED' | null;

export interface PipelineState {
	step: PipelineStep;
	progress: number;
	logs: string[];
	sourceImageUrl: string | null;
	modelUrl: string | null;
	error: string | null;
	queueStatus: QueueStatus;
}

function createPipelineStore() {
	let state = $state<PipelineState>({
		step: 'idle',
		progress: 0,
		logs: [],
		sourceImageUrl: null,
		modelUrl: null,
		error: null,
		queueStatus: null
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

		get modelUrl() {
			return state.modelUrl;
		},

		get error() {
			return state.error;
		},

		get queueStatus() {
			return state.queueStatus;
		},

		get isProcessing() {
			return state.step !== 'idle' && state.step !== 'complete';
		},

		setStep(step: PipelineStep) {
			state.step = step;
			state.error = null;
		},

		setProgress(progress: number, log?: string) {
			state.progress = Math.min(100, Math.max(0, progress));
			if (log) {
				state.logs = [...state.logs, log];
			}
		},

		addLog(log: string) {
			state.logs = [...state.logs, log];
		},

		setSourceImage(url: string) {
			state.sourceImageUrl = url;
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
				state.logs = [...state.logs, log];
			}
		},

		reset() {
			state = {
				step: 'idle',
				progress: 0,
				logs: [],
				sourceImageUrl: null,
				modelUrl: null,
				error: null,
				queueStatus: null
			};
		}
	};
}

export const pipeline = createPipelineStore();
