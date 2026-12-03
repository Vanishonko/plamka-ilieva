# Builds the voucher training schedule from assets/tablica.csv so the CSV stays
# the single source of truth. The table is rendered as static HTML at build time.
require "csv"

module Plamka
  class VoucherSchedule < Jekyll::Generator
    priority :low

    def generate(site)
      path = File.join(site.source, "assets", "tablica.csv")

      unless File.file?(path)
        Jekyll.logger.warn "Voucher schedule:", "assets/tablica.csv not found"
        return
      end

      table = CSV.read(path, encoding: "bom|utf-8")
      header_index = table.index { |row| row&.first&.to_s&.strip == "№" } || 0
      title = table[0]&.find { |cell| !cell.to_s.strip.empty? }.to_s.strip

      rows = table[(header_index + 1)..] || []
      records = rows.filter_map do |row|
        cells = row.map { |cell| cell.to_s.strip }
        next if cells.all?(&:empty?)

        {
          "number"  => cells[0],
          "course"  => cells[1],
          "type"    => cells[2],
          "form"    => cells[3],
          "place"   => cells[4],
          "period"  => cells[5],
          "modules" => cells[6]
        }
      end

      groups = records.group_by { |record| record["type"] }

      site.data["voucher_schedule"] = {
        "title"   => title,
        "columns" => table[header_index].map { |cell| cell.to_s.strip },
        "rows"    => records,
        "groups"  => groups.map { |type, group_rows| { "type" => type, "rows" => group_rows } }
      }

      Jekyll.logger.info "Voucher schedule:", "loaded #{records.size} trainings"
    rescue CSV::MalformedCSVError => e
      Jekyll.logger.error "Voucher schedule:", "could not parse assets/tablica.csv (#{e.message})"
      site.data["voucher_schedule"] = nil
    end
  end
end
