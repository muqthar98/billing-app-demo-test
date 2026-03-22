"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Building2, Save, Pencil } from "lucide-react"
import { Company } from "@/lib/types"

export function CompanyProfile() {
  const [editing, setEditing] = useState(false)
  const [companyData, setCompanyData] = useState<Company | null>(null)

  const fetchCompany = async () => {
    try {
      const res = await fetch("/api/company")
      const data = await res.json()
      console.log("daaaaaaaaaaaa", data)
      setCompanyData(data.content[0])
    } catch (err) {
      console.error("Fetch error", err)
    }
  }

  useEffect(() => {
    fetchCompany();
  }, [])


  // Only editable fields
  const editableFields = ["address", "phone", "email"]

  const handleChange = (field: string, value: string) => {
    setCompanyData((prev) => prev ? { ...prev, [field]: value } : null)
  }

  const handleSave = async () => {
    try {
      const res = await fetch("/api/company", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(companyData),
      })

      if (!res.ok) throw new Error("Failed to update")

      setEditing(false)
      alert("Updated successfully")
    } catch (err) {
      console.error(err)
      alert("Update failed")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Company Profile</h2>
          <p className="text-sm text-muted-foreground">
            Manage your company information and TRN details
          </p>
        </div>

        {/* Button logic */}
        <Button
          onClick={() => {
            if (editing) handleSave()
            else setEditing(true)
          }}
          variant={editing ? "default" : "outline"}
        >
          {editing ? (
            <>
              <Save className="mr-2 size-4" /> Save Changes
            </>
          ) : (
            <>
              <Pencil className="mr-2 size-4" /> Edit Profile
            </>
          )}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="flex size-16 items-center justify-center rounded-xl bg-primary/10">
              <Building2 className="size-8 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">{companyData?.name}</CardTitle>
              <p className="text-sm text-muted-foreground">
                TRN: {companyData?.trn}
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {[
              { label: "Company Name", field: "name", value: companyData?.name },
              { label: "TRN", field: "trn", value: companyData?.trn },
              { label: "Address", field: "address", value: companyData?.address },
              { label: "City", field: "city", value: companyData?.city },
              { label: "Country", field: "country", value: companyData?.country },
              { label: "Phone", field: "phone", value: companyData?.phone },
              { label: "Email", field: "email", value: companyData?.email },
            ].map((item) => {
              const isEditable = editableFields.includes(item.field)

              return (
                <div key={item.field} className="flex flex-col gap-1.5">
                  <Label className="text-sm font-medium text-muted-foreground">
                    {item.label}
                  </Label>

                  <Input
                    value={item.value}
                    disabled={!editing || !isEditable} // 🔥 key line
                    onChange={(e) =>
                      handleChange(item.field, e.target.value)
                    }
                  />
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* VAT Card unchanged */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">UAE VAT Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm text-muted-foreground">VAT Rate</Label>
              <p className="rounded-lg border bg-muted/50 px-3 py-2.5 text-sm font-semibold">
                5%
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-sm text-muted-foreground">
                VAT Status
              </Label>
              <p className="rounded-lg border bg-success/10 px-3 py-2.5 text-sm text-success">
                Active
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-sm text-muted-foreground">Currency</Label>
              <p className="rounded-lg border bg-muted/50 px-3 py-2.5 text-sm">
                AED
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}