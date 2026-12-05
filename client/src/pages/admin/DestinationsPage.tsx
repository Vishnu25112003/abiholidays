import { Box } from '@mui/material';
import { destinations } from '@/api/admin';
import PageHeader from '@/components/admin/PageHeader';
import Panel from '@/components/admin/Panel';
import SimpleListManager from '@/components/admin/SimpleListManager';
import type { Destination } from '@/types';

export default function DestinationsPage() {
  return (
    <>
      <PageHeader
        title="Destinations"
        description="The destination list in the search bar and enquiry form."
      />
      <Box sx={{ maxWidth: 720 }}>
        <Panel>
          <SimpleListManager<Destination>
            queryKey="destinations"
            api={destinations}
            itemLabel="Destination"
            newItem={{ name: '', sortOrder: 0, isActive: true }}
            columns={[{ key: 'name', label: 'Destination', placeholder: 'Maldives' }]}
          />
        </Panel>
      </Box>
    </>
  );
}
