import { CardContent } from "@/components/ui/card"
import { Card } from "@/components/ui/card"
import Link from "next/link"

import Trophy from "path-to-trophy-icon" // Import Trophy icon component
import ArrowRight from "path-to-arrow-right-icon" // Import ArrowRight icon component
;<Link href="/tournaments" className="block">
  <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 border-battle-green/20 hover:border-battle-green/40">
    <CardContent className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-battle-green/10 rounded-lg flex items-center justify-center">
          <Trophy className="w-6 h-6 text-battle-green" />
        </div>
        <ArrowRight className="w-5 h-5 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">Turnirlar</h3>
      <p className="text-sm text-muted-foreground">Eng yaxshi o'quvchilar bilan raqobatlashing</p>
    </CardContent>
  </Card>
</Link>
