import { ChannelProvider } from './context/ChannelContext';
import { ChannelShell } from './components/ChannelShell';

export default function App() {
  return (
    <ChannelProvider>
      <ChannelShell />
    </ChannelProvider>
  );
}
