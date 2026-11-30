import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { AccessGate } from "./components/AccessGate";
import { WalkthroughLayout } from "./components/WalkthroughLayout";
import { Toaster } from "./components/ui/toaster";
import { ScrollToTop } from "./components/ScrollToTop";
import NotFound from "./pages/not-found";
import AdminCodes from "./pages/admin-codes";
import WalkthroughCompanion from "./pages/walkthrough-companion";
import WalkthroughTool from "./pages/walkthrough-tool";
import WalkthroughReflections from "./pages/walkthrough-reflections";
import WalkthroughDetail from "./pages/walkthrough-detail";
import WalkthroughSetup from "./pages/walkthrough-setup";
import WalkthroughCapture from "./pages/walkthrough-capture";
import WalkthroughSessions from "./pages/walkthrough-sessions";
import WalkthroughSessionNew from "./pages/walkthrough-session-new";
import WalkthroughSessionDetail from "./pages/walkthrough-session-detail";
import WalkthroughSessionPrintPacket from "./pages/walkthrough-session-print-packet";
import WalkthroughEvidenceGuides from "./pages/walkthrough-evidence-guides";
import WalkthroughRubrics from "./pages/walkthrough-rubrics";
import WalkthroughRubricsPrint from "./pages/walkthrough-rubrics-print";
import WalkthroughPrintPacketPreview from "./pages/walkthrough-print-packet-preview";
import WalkthroughPrintPacket from "./pages/walkthrough-print-packet";
import WalkthroughBlankPacketPrint from "./pages/walkthrough-blank-packet-print";
import WalkthroughPacketUpload from "./pages/walkthrough-packet-upload";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function Protected({ component: Component }: { component: React.ComponentType }) {
  return (
    <AccessGate>
      <WalkthroughLayout>
        <Component />
      </WalkthroughLayout>
    </AccessGate>
  );
}

const ROUTES: [string, React.ComponentType][] = [
  ["/walkthrough-companion", WalkthroughCompanion],
  ["/walkthrough-sessions/new", WalkthroughSessionNew],
  ["/walkthrough-sessions/:id/print", WalkthroughSessionPrintPacket],
  ["/walkthrough-sessions/:id", WalkthroughSessionDetail],
  ["/walkthrough-sessions", WalkthroughSessions],
  ["/walkthrough-tool/new", WalkthroughSetup],
  ["/walkthrough-tool/:id/capture", WalkthroughCapture],
  ["/walkthrough-tool/:id/print", WalkthroughPrintPacket],
  ["/walkthrough-packet-upload", WalkthroughPacketUpload],
  ["/walkthrough-evidence-guides", WalkthroughEvidenceGuides],
  ["/walkthrough-rubrics-print", WalkthroughRubricsPrint],
  ["/walkthrough-rubrics", WalkthroughRubrics],
  ["/walkthrough-blank-packet/print", WalkthroughBlankPacketPrint],
  ["/walkthrough-print-packet-preview", WalkthroughPrintPacketPreview],
  ["/walkthrough-tool", WalkthroughTool],
  ["/walkthroughs/:id/reflection", WalkthroughDetail],
  ["/walkthrough-reflections", WalkthroughReflections],
];

export default function App() {
  return (
    <WouterRouter base={basePath}>
      <QueryClientProvider client={queryClient}>
        <ScrollToTop />
        <Switch>
          <Route path="/"><Redirect to="/walkthrough-tool" /></Route>
          <Route path="/admin" component={AdminCodes} />
          {ROUTES.map(([path, component]) => (
            <Route key={path} path={path}>
              <Protected component={component} />
            </Route>
          ))}
          <Route component={NotFound} />
        </Switch>
      </QueryClientProvider>
      <Toaster />
    </WouterRouter>
  );
}
