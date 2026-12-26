import CoreML
import Foundation
@main struct Plan {
    static func name(_ d: MLComputeDevice) -> String {
        switch d {
        case .cpu:return "CPU"
        case .gpu:return "GPU"
        case .neuralEngine:return "ANE"
        @unknown default:return "unknown"
        }
    }
    static func main() async throws {
        let c=MLModelConfiguration()
        c.computeUnits = .cpuAndNeuralEngine
        print("model,layer,type,preferred,supported")
        for file in CommandLine.arguments.dropFirst() {
            let url=URL(fileURLWithPath:file)
            let p=try await MLComputePlan.load(contentsOf:url,configuration:c)
            guard case .neuralNetwork(let nn)=p.modelStructure else {fatalError("Unexpected model type")}
            for l in nn.layers {
                let usage=p.deviceUsage(for:l)
                print([url.deletingPathExtension().lastPathComponent,l.name,l.type,usage.map{name($0.preferred)} ?? "unknown",usage?.supported.map(name).joined(separator:"+") ?? "unknown"].joined(separator:","))
            }
        }
    }
}
