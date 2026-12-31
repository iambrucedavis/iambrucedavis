"use client";

import React, { useEffect, useRef } from "react";
import { RotateCcw, Sparkles, X } from "lucide-react";
import shadowvetData from "@/data/shadowvet-vendors.json";
import { usePortfolio } from "./PortfolioContext";
import { TopologyCanvas } from "./TopologyCanvas";

export function LabVaultDrawer() {
  const { labVaultOpen, closeLabVault, resetEggs, triggerClick } =
    usePortfolio();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (labVaultOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [labVaultOpen]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (sheetRef.current && !sheetRef.current.contains(e.target as Node)) {
      triggerClick("drawer");
      closeLabVault();
    }
  };

  const handleCancel = (e: React.SyntheticEvent<HTMLDialogElement>) => {
    e.preventDefault();
    triggerClick("drawer");
    closeLabVault();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="lab-vault-title"
      onClick={handleBackdropClick}
      onCancel={handleCancel}
      onClose={closeLabVault}
      className="dossier-dialog"
    >
      <div className="relative h-full w-full">
        <div
          ref={sheetRef}
          className="dossier-sheet fixed inset-y-0 right-0 h-full w-full max-w-[540px] border-l-[1.5px] border-[var(--tag-border)] bg-[var(--bg)] text-[var(--ink)] flex flex-col justify-between overflow-y-auto"
        >
          <div>
            {/* Top Bar */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--card)] px-6 py-4">
              <div className="flex items-center gap-2 font-mono text-xs font-bold tracking-[0.11em] uppercase">
                <Sparkles
                  className="h-3.5 w-3.5 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <span id="lab-vault-title">LAB VAULT // 3/3 UNLOCKED</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  triggerClick("drawer");
                  closeLabVault();
                }}
                aria-label="Close Lab Vault"
                className="gallery-control inline-flex items-center gap-1.5 border-[1.5px] border-[var(--tag-border)] bg-[var(--card)] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
              >
                <span>ESC</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Prototype 01: SHADOWVET Live Risk Cards */}
            <div className="p-6 border-b border-[var(--border)] space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold tracking-[0.12em] uppercase text-[var(--accent)]">
                  PROTOTYPE 01 // SHADOWVET VENDOR SCORES
                </span>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  LIVE JSON
                </span>
              </div>

              <div className="space-y-2.5">
                {shadowvetData.vendors.map((v) => {
                  const isBlock = v.verdict === "BLOCK";
                  return (
                    <div
                      key={v.id}
                      className="rounded-[2px] border border-[var(--border)] bg-[var(--card)] p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="font-display font-bold text-sm text-[var(--ink)]">
                          {v.vendorName}
                        </div>
                        <div className="font-mono text-[10px] text-[var(--muted)] truncate">
                          {v.category}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 font-mono text-[10px] font-bold">
                        <span
                          className={`rounded-[2px] border px-2 py-0.5 ${
                            isBlock
                              ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                              : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]"
                          }`}
                        >
                          {v.verdict}
                        </span>
                        <span className="w-8 text-right text-[var(--ink)]">
                          {v.riskScore}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Prototype 02: Interactive 3D Blast-Radius Topology */}
            <div className="p-6 space-y-3">
              <div className="font-mono text-[10px] font-bold tracking-[0.12em] uppercase text-[var(--accent)]">
                PROTOTYPE 02 // 3D IDENTITY BLAST-RADIUS LAB
              </div>
              <TopologyCanvas />
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="border-t border-[var(--border)] bg-[var(--card)] px-6 py-4 flex items-center justify-between font-mono text-[10px] uppercase">
            <span className="text-[var(--muted)]">
              CURIOSITY REWARDED · 03/03
            </span>
            <button
              type="button"
              onClick={resetEggs}
              className="inline-flex items-center gap-1.5 text-[var(--muted)] hover:text-[var(--accent)] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>RESET SECRETS</span>
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
