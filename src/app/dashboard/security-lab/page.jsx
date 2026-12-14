// Security Lab page: real hashing, RSA and Diffie-Hellman demonstrations.
import { Chip, Tabs } from "@heroui/react";

import DiffieHellmanLab from "@/components/dashboard/DiffieHellmanLab";
import HashingLab from "@/components/dashboard/HashingLab";
import RsaLab from "@/components/dashboard/RsaLab";

export const metadata = { title: "Security Lab" };

export default function SecurityLabPage() {
  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Security Lab
        </h1>
        <Chip size="sm" color="accent" variant="soft">
          Live demos
        </Chip>
      </div>
      <p className="mt-2 max-w-2xl text-base leading-7 text-muted">
        Run real bcrypt, RSA and Diffie-Hellman operations against the API.
        Every value is temporary and created for learning only.
      </p>

      <Tabs className="mt-6" defaultSelectedKey="hashing">
        <Tabs.ListContainer>
          <Tabs.List aria-label="Security Lab algorithms">
            <Tabs.Tab id="hashing">
              Hashing
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="rsa">
              RSA
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="dh">
              Diffie-Hellman
              <Tabs.Indicator />
            </Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>

        <Tabs.Panel id="hashing" className="pt-4">
          <HashingLab />
        </Tabs.Panel>

        <Tabs.Panel id="rsa" className="pt-4">
          <RsaLab />
        </Tabs.Panel>

        <Tabs.Panel id="dh" className="pt-4">
          <DiffieHellmanLab />
        </Tabs.Panel>
      </Tabs>
    </section>
  );
}
