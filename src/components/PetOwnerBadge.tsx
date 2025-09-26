import { Badge } from "@/components/ui/badge";
import { usePetOwnership } from "@/shared/hooks/usePetOwnership";
import { Heart } from "lucide-react";

interface PetOwnerBadgeProps {
  userId: string;
  showCount?: boolean;
}

const PetOwnerBadge = ({ userId, showCount = false }: PetOwnerBadgeProps) => {
  const { isPetOwner, petsCount, loading } = usePetOwnership(userId);

  if (loading || !isPetOwner) {
    return null;
  }

  return (
    <Badge variant="outline" className="bg-purple-100 text-purple-800">
      <Heart className="w-3 h-3 mr-1" />
      Pet Owner
      {showCount && petsCount > 0 && ` (${petsCount})`}
    </Badge>
  );
};

export default PetOwnerBadge;