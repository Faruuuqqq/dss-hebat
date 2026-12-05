import { WorkspaceShell } from '@/components/workspace/shell';
import { WorkspaceProvider } from '@/components/workspace/store';
import { ImageryProvider } from '@/components/workspace/imagery';
export default function Layout({ children }: {
  children: React.ReactNode;
}) {
  return <WorkspaceProvider>
    <ImageryProvider>
      <WorkspaceShell>
        {children}
      </WorkspaceShell>
    </ImageryProvider>
  </WorkspaceProvider>;
}
