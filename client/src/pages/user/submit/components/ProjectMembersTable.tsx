import type { ProjectMemberDraft } from "../../../../types/userProject";

interface ProjectMembersTableProps {
  members: ProjectMemberDraft[];
  onAddMember: () => void;
  onRemoveMember: (id: string) => void;
  onUpdateMember: (
    id: string,
    field: keyof Omit<ProjectMemberDraft, "id">,
    value: string
  ) => void;
}

const CELL_INPUT_CLASS =
  "w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100";

export default function ProjectMembersTable({
  members,
  onAddMember,
  onRemoveMember,
  onUpdateMember,
}: ProjectMembersTableProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-semibold text-slate-800">
          รายชื่อสมาชิกโครงการ <span className="text-rose-500">*</span>
        </label>
        <button
          type="button"
          onClick={onAddMember}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-indigo-700"
        >
          <svg
            className="h-3.5 w-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4.5v15m7.5-7.5h-15"
            />
          </svg>
          เพิ่มสมาชิก
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50/80 text-xs font-semibold text-slate-600">
            <tr>
              <th className="w-14 px-3 py-2.5 text-center">ลำดับ</th>
              <th className="min-w-[180px] px-3 py-2.5 text-left">ชื่อ-นามสกุล</th>
              <th className="min-w-[130px] px-3 py-2.5 text-left">รหัสบุคลากร</th>
              <th className="min-w-[160px] px-3 py-2.5 text-left">
                ตำแหน่งในโครงการ
              </th>
              <th className="min-w-[160px] px-3 py-2.5 text-left">หน่วยงาน</th>
              <th className="w-12 px-2 py-2.5 text-center" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {members.map((member, index) => (
              <tr key={member.id} className="hover:bg-slate-50/40">
                <td className="px-3 py-2.5 text-center text-xs font-medium text-slate-500">
                  {index + 1}
                </td>
                <td className="px-2 py-2">
                  <input
                    type="text"
                    value={member.memberName}
                    onChange={(e) =>
                      onUpdateMember(member.id, "memberName", e.target.value)
                    }
                    placeholder="ชื่อ-นามสกุล"
                    className={CELL_INPUT_CLASS}
                  />
                </td>
                <td className="px-2 py-2">
                  <input
                    type="text"
                    maxLength={10}
                    value={member.memberEmployeeId}
                    onChange={(e) =>
                      onUpdateMember(
                        member.id,
                        "memberEmployeeId",
                        e.target.value
                      )
                    }
                    placeholder="รหัสพนักงาน"
                    className={CELL_INPUT_CLASS}
                  />
                </td>
                <td className="px-2 py-2">
                  <input
                    type="text"
                    value={member.memberPosition}
                    onChange={(e) =>
                      onUpdateMember(
                        member.id,
                        "memberPosition",
                        e.target.value
                      )
                    }
                    placeholder={index === 0 ? "หัวหน้าโครงการ" : "ผู้ร่วมโครงการ"}
                    className={CELL_INPUT_CLASS}
                  />
                </td>
                <td className="px-2 py-2">
                  <input
                    type="text"
                    value={member.memberDepartment}
                    onChange={(e) =>
                      onUpdateMember(
                        member.id,
                        "memberDepartment",
                        e.target.value
                      )
                    }
                    placeholder="หน่วยงาน / แผนก"
                    className={CELL_INPUT_CLASS}
                  />
                </td>
                <td className="px-2 py-2 text-center">
                  <button
                    type="button"
                    disabled={members.length <= 1}
                    onClick={() => onRemoveMember(member.id)}
                    aria-label={`ลบสมาชิกแถวที่ ${index + 1}`}
                    className="inline-flex items-center justify-center rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-[#C62845] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.8}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                      />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-500">
        ช่องที่ไม่มีข้อมูลสามารถเว้นว่างไว้ได้ (ระบุรายชื่อสมาชิกทุกคนในโครงการ อย่างน้อย 1 คน)
      </p>
    </div>
  );
}
