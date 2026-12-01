import { Facebook } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function TakeMeSocialLinks() {
  return (
    <nav aria-label="TakeMe na sociálnych sieťach" className="flex flex-wrap justify-center gap-3 py-6">
      <Button asChild variant="outline">
        <a href="https://www.facebook.com/profile.php?id=61594743317050" target="_blank" rel="noopener noreferrer">
          <Facebook className="mr-2 h-4 w-4" /> TakeMe na Facebooku
        </a>
      </Button>
    </nav>
  );
}